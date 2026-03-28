import { CDPClient } from '../../core/cdp-client.js';
import { SelectorEval } from '../../core/selector-eval.js';
import { JSDOM } from 'jsdom';

export async function findElementTool(cdpClient: CDPClient, args: any) {
  const { selector, pierceShadow = true } = args;

  await cdpClient.ensureConnected();
  const html = await cdpClient.getPageDOM(pierceShadow);
  const dom = new JSDOM(html);
  const elements = SelectorEval.findElements(dom.window.document, selector);

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(
          {
            count: elements.length,
            elements: elements.map((el) => ({
              tagName: el.tagName,
              selector: SelectorEval.getBestSelector(el),
              attributes: Array.from(el.attributes).reduce((acc: any, attr) => {
                acc[attr.name] = attr.value;
                return acc;
              }, {}),
            })),
          },
          null,
          2
        ),
      },
    ],
  };
}
