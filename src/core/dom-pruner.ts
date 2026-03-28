import { JSDOM } from 'jsdom';

export class DOMPruner {
  private static PRESERVED_ATTRIBUTES = [
    'id',
    'name',
    'role',
    'type',
    'value',
    'placeholder',
    'title',
    'alt',
    'aria-label',
    'aria-labelledby',
    'aria-describedby',
    'aria-hidden',
    'data-cy',
    'data-test',
    'data-testid',
  ];

  private static REMOVED_TAGS = ['script', 'style', 'iframe', 'svg', 'noscript', 'link', 'meta'];

  static prune(html: string): string {
    const dom = new JSDOM(html);
    const document = dom.window.document;

    this.traverseAndPrune(document.body);

    return document.body.innerHTML;
  }

  private static traverseAndPrune(element: Element) {
    // 1. Remove non-essential tags
    const children = Array.from(element.children);
    for (const child of children) {
      if (this.REMOVED_TAGS.includes(child.tagName.toLowerCase())) {
        child.remove();
        continue;
      }
      this.traverseAndPrune(child);
    }

    // 2. Strip attributes except preserved ones
    const attributes = Array.from(element.attributes);
    for (const attr of attributes) {
      if (
        !this.PRESERVED_ATTRIBUTES.includes(attr.name.toLowerCase()) &&
        !attr.name.toLowerCase().startsWith('data-')
      ) {
        element.removeAttribute(attr.name);
      }
    }

    // 3. Remove "empty" layout elements (optional enhancement for US2)
    // If it's a div/span with no attributes and no text content (other than whitespace),
    // it's likely just for layout and can be pruned.
    // However, we must be careful not to remove containers of interactive elements.
    // For MVP, we'll keep it simple and just strip attributes.
  }
}
