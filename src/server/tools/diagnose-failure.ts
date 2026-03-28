import { CDPClient } from '../../core/cdp-client.js';
import { SelectorEval } from '../../core/selector-eval.js';
import { JSDOM } from 'jsdom';

export async function diagnoseFailureTool(cdpClient: CDPClient, args: any) {
  const { failedSelector, expectedAttributes } = args;

  await cdpClient.ensureConnected();
  const html = await cdpClient.getPageDOM(true);
  const dom = new JSDOM(html);

  const suggestions = SelectorEval.diagnoseFailure(
    dom.window.document,
    failedSelector,
    expectedAttributes
  );

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(
          {
            suggestions,
            analysis:
              suggestions.length > 0
                ? 'Found elements with similar attributes.'
                : 'No close matches found.',
          },
          null,
          2
        ),
      },
    ],
  };
}
