export interface ElementSelector {
  strategy: number;
  type: string;
  value: string;
  score: number;
}

export class SelectorEval {
  private static TIER_1 = ['data-cy', 'data-test', 'data-testid', 'id'];
  private static TIER_2 = ['aria-label', 'name', 'role', 'placeholder'];

  static getBestSelector(element: Element): ElementSelector {
    // Tier 1
    for (const attr of this.TIER_1) {
      const val = element.getAttribute(attr);
      if (val) {
        return {
          strategy: 1,
          type: attr === 'id' ? 'id' : 'attribute',
          value: attr === 'id' ? `#${val}` : `[${attr}="${val}"]`,
          score: 10,
        };
      }
    }

    // Tier 2
    for (const attr of this.TIER_2) {
      const val = element.getAttribute(attr);
      if (val) {
        return {
          strategy: 2,
          type: 'attribute',
          value: `[${attr}="${val}"]`,
          score: 20,
        };
      }
    }

    // Tier 3: Classes
    if (element.className && typeof element.className === 'string') {
      const classes = element.className.trim().split(/\s+/);
      if (classes.length > 0 && classes[0] !== '') {
        return {
          strategy: 3,
          type: 'class',
          value: `.${classes[0]}`, // Simple first class for now
          score: 30,
        };
      }
    }

    // Tier 4: Tag name (last resort)
    return {
      strategy: 4,
      type: 'tag',
      value: element.tagName.toLowerCase(),
      score: 100,
    };
  }

  static findElements(document: Document, selector: string): Element[] {
    try {
      return Array.from(document.querySelectorAll(selector));
    } catch (e) {
      return [];
    }
  }

  static diagnoseFailure(
    document: Document,
    failedSelector: string,
    expectedAttributes?: Record<string, string>
  ): ElementSelector[] {
    // 1. If it's an attribute selector [attr="val"], try to find elements with similar attributes
    const attrMatch = failedSelector.match(/\[(.+)="(.+)"\]/);
    if (attrMatch) {
      const [_, attr, val] = attrMatch;
      // Find all elements and score them based on attribute similarity
      const allElements = Array.from(document.querySelectorAll('*'));
      const suggestions = allElements
        .map((el) => {
          const actualVal = el.getAttribute(attr);
          if (actualVal) {
            // Very simple similarity: if it contains the substring or is contained by it
            if (actualVal.includes(val) || val.includes(actualVal)) {
              return this.getBestSelector(el);
            }
          }
          return null;
        })
        .filter((s): s is ElementSelector => s !== null);

      return suggestions.slice(0, 5);
    }

    return [];
  }
}
