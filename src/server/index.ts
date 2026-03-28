import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';
import { CDPClient } from '../core/cdp-client.js';
import { Logger } from '../core/logger.js';
import { fetchDomTool } from './tools/fetch-dom.js';
import { findElementTool } from './tools/find-element.js';
import { diagnoseFailureTool } from './tools/diagnose-failure.js';

export class BrowserBridgeServer {
  private server: Server;
  private cdpClient: CDPClient;

  constructor() {
    this.server = new Server(
      {
        name: 'mcp-browser-bridge',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.cdpClient = new CDPClient();
    this.setupHandlers();

    // Error handling
    this.server.onerror = (error) => {
      Logger.error('MCPServer', `MCP Server Error: ${error.message}`);
    };

    process.on('SIGINT', async () => {
      await this.shutdown();
      process.exit(0);
    });
  }

  private setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: 'fetch_dom',
          description:
            'Captures the live DOM state from the active browser tab. Applies DTPP pruning to reduce token count (25x) while preserving interactive nodes. Keywords: DOM, HTML, Pruning, UI context.',
          inputSchema: {
            type: 'object',
            properties: {
              timeout: {
                type: 'number',
                description: 'Max time in ms to wait for network idle. Default 5000.',
              },
              includeShadowDom: {
                type: 'boolean',
                description: 'Whether to pierce shadow roots. Default true.',
              },
            },
          },
        },
        {
          name: 'find_element',
          description:
            'Locates elements in the live DOM using the deterministic selector hierarchy. Ideal for finding stable targets for test automation. Keywords: Selectors, Elements, Hierarchy, Resilient.',
          inputSchema: {
            type: 'object',
            properties: {
              selector: {
                type: 'string',
                description: 'CSS selector or attribute-based query.',
              },
              pierceShadow: {
                type: 'boolean',
                description: 'Whether to look inside shadow roots. Default true.',
              },
            },
            required: ['selector'],
          },
        },
        {
          name: 'diagnose_failure',
          description:
            'Analyzes broken or missing selectors against the current DOM and suggests the most likely replacement based on attribute similarity. Keywords: Self-healing, Debug, Fix, Selector Recovery.',
          inputSchema: {
            type: 'object',
            properties: {
              failedSelector: {
                type: 'string',
                description: 'The selector that was not found.',
              },
              expectedAttributes: {
                type: 'object',
                description: 'Key-value pairs expected on the missing element.',
                additionalProperties: { type: 'string' },
              },
            },
            required: ['failedSelector'],
          },
        },
      ],
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        if (name === 'fetch_dom') {
          return await fetchDomTool(this.cdpClient, args || {});
        }
        if (name === 'find_element') {
          return await findElementTool(this.cdpClient, args || {});
        }
        if (name === 'diagnose_failure') {
          return await diagnoseFailureTool(this.cdpClient, args || {});
        }

        throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
      } catch (error: any) {
        if (error instanceof McpError) throw error;

        Logger.error('MCPServer', `Error executing tool ${name}: ${error.message}`);
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${error.message}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  async run() {
    try {
      // Attempt CDP connection on startup
      await this.cdpClient.connect().catch((err) => {
        Logger.warn(
          'MCPServer',
          `Initial CDP connection failed: ${err.message}. Will retry on tool calls.`
        );
      });

      const transport = new StdioServerTransport();
      await this.server.connect(transport);
      Logger.info('MCPServer', 'MCP Server running on stdio');
    } catch (error: any) {
      Logger.error('MCPServer', `Failed to start server: ${error.message}`);
      throw error;
    }
  }

  async shutdown() {
    await this.cdpClient.disconnect();
    await this.server.close();
    Logger.info('MCPServer', 'Server shutdown');
  }
}

const server = new BrowserBridgeServer();
server.run().catch((error) => {
  Logger.error('MCPServer', `Fatal error during startup: ${error.message}`);
  process.exit(1);
});
