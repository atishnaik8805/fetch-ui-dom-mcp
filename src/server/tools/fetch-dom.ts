import { CDPClient } from '../../core/cdp-client.js';
import { DOMPruner } from '../../core/dom-pruner.js';

export async function fetchDomTool(cdpClient: CDPClient, args: any) {
  const { timeout = 5000, prune = true, includeShadowDom = true } = args;

  await cdpClient.ensureConnected();
  await cdpClient.waitForNetworkIdle(timeout);

  let dom = await cdpClient.getPageDOM(includeShadowDom);

  if (prune) {
    dom = DOMPruner.prune(dom);
  }

  const url =
    (await cdpClient.getClient().Page.getNavigationHistory()).entries.slice(-1)[0]?.url || '';

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(
          {
            dom,
            url,
            status: 'success',
          },
          null,
          2
        ),
      },
    ],
  };
}
