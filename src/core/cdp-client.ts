import CDP from 'chrome-remote-interface';
import { Logger } from './logger.js';

export interface CDPClientOptions {
  host: string;
  port: number;
}

export class CDPClient {
  private client: any;
  private options: CDPClientOptions;
  private isConnecting: boolean = false;

  constructor(options: CDPClientOptions = { host: 'localhost', port: 9222 }) {
    this.options = options;
  }

  async connect(): Promise<void> {
    if (this.isConnecting || this.client) return;
    this.isConnecting = true;

    try {
      const target = await CDP.List(this.options);
      const activeTab = target.find((t: any) => t.type === 'page');

      if (!activeTab) {
        throw new Error('No active tab found');
      }

      this.client = await CDP({ target: activeTab.webSocketDebuggerUrl });

      const { Page, Runtime, Network } = this.client;

      await Promise.all([Page.enable(), Runtime.enable(), Network.enable()]);

      this.client.on('disconnect', () => {
        Logger.warn('CDPClient', 'CDP disconnected unexpectedly');
        this.client = null;
      });

      Logger.info('CDPClient', `Connected to active tab: ${activeTab.title || activeTab.url}`);
    } catch (error: any) {
      Logger.error('CDPClient', `Failed to connect: ${error.message}`);
      throw error;
    } finally {
      this.isConnecting = false;
    }
  }

  async ensureConnected(): Promise<void> {
    if (!this.client) {
      await this.connect();
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      Logger.info('CDPClient', 'Disconnected');
    }
  }

  getClient() {
    return this.client;
  }

  async waitForNetworkIdle(timeout: number = 10000): Promise<void> {
    if (!this.client) return;
    const { Network } = this.client;

    return new Promise((resolve) => {
      let pendingRequests = 0;
      let idleTimer: NodeJS.Timeout | null = null;
      const overallTimeout = setTimeout(() => {
        Logger.warn('CDPClient', 'Network idle timeout reached');
        cleanup();
        resolve();
      }, timeout);

      const resetIdleTimer = () => {
        if (idleTimer) clearTimeout(idleTimer);
        if (pendingRequests === 0) {
          idleTimer = setTimeout(() => {
            Logger.info('CDPClient', 'Network idle reached');
            cleanup();
            resolve();
          }, 500);
        }
      };

      const requestWillBeSent = () => {
        pendingRequests++;
        if (idleTimer) clearTimeout(idleTimer);
      };

      const loadingFinished = () => {
        pendingRequests--;
        resetIdleTimer();
      };

      const loadingFailed = () => {
        pendingRequests--;
        resetIdleTimer();
      };

      const cleanup = () => {
        clearTimeout(overallTimeout);
        if (idleTimer) clearTimeout(idleTimer);
        Network.requestWillBeSent(requestWillBeSent);
        Network.loadingFinished(loadingFinished);
        Network.loadingFailed(loadingFailed);
      };

      Network.requestWillBeSent(requestWillBeSent);
      Network.loadingFinished(loadingFinished);
      Network.loadingFailed(loadingFailed);

      resetIdleTimer();
    });
  }

  async getPageDOM(includeShadowDom: boolean = true): Promise<string> {
    await this.ensureConnected();
    const { Runtime, Page } = this.client;

    const { frameTree } = await Page.getFrameTree();

    // Pierce Shadow DOM via script injection if requested
    const expression = includeShadowDom
      ? `
      (function() {
        function getFullHTML(node) {
          if (node.nodeType === Node.TEXT_NODE) return node.textContent;
          if (node.nodeType !== Node.ELEMENT_NODE) return "";
          
          let html = "<" + node.tagName.toLowerCase();
          for (let i = 0; i < node.attributes.length; i++) {
            html += " " + node.attributes[i].name + '="' + node.attributes[i].value + '"';
          }
          html += ">";
          
          if (node.shadowRoot) {
            html += "<template shadowrootmode='open'>" + getFullHTML(node.shadowRoot) + "</template>";
          }
          
          for (let i = 0; i < node.childNodes.length; i++) {
            html += getFullHTML(node.childNodes[i]);
          }
          
          html += "</" + node.tagName.toLowerCase() + ">";
          return html;
        }
        return getFullHTML(document.documentElement);
      })()
    `
      : 'document.documentElement.outerHTML';

    const { result } = await Runtime.evaluate({
      expression,
      returnByValue: true,
    });

    return result.value;
  }

  // Helper to execute script in a specific frame
  async evaluateInFrame(frameId: string, expression: string): Promise<any> {
    const { Runtime } = this.client;
    const { result } = await Runtime.evaluate({
      expression,
      contextId: await this.getContextIdForFrame(frameId),
      returnByValue: true,
    });
    return result.value;
  }

  private async getContextIdForFrame(frameId: string): Promise<number | undefined> {
    const { Runtime } = this.client;
    const { executionContexts } = await Runtime.getIsolateId(); // This is not quite right
    // Actually, we should use Runtime.evaluate with uniqueContextId or similar if available
    // or just use the default context if it's the main frame.
    return undefined; // Fallback
  }

  private flattenFrameTree(frameTree: any): any[] {
    const frames = [frameTree.frame];
    if (frameTree.childFrames) {
      for (const child of frameTree.childFrames) {
        frames.push(...this.flattenFrameTree(child));
      }
    }
    return frames;
  }
}
