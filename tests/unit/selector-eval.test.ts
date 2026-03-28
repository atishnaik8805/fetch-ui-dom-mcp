import { describe, it, expect } from 'vitest';
import { SelectorEval } from '../../src/core/selector-eval.js';
import { JSDOM } from 'jsdom';

describe('SelectorEval', () => {
  it('should prioritize data-cy over other attributes', () => {
    const html =
      '<div><button id="btn1" data-cy="submit-btn" aria-label="Submit">Click</button></div>';
    const dom = new JSDOM(html);
    const button = dom.window.document.querySelector('button')!;

    const selector = SelectorEval.getBestSelector(button);
    expect(selector.type).toBe('attribute');
    expect(selector.value).toBe('[data-cy="submit-btn"]');
    expect(selector.strategy).toBe(1); // Tier 1
  });

  it('should use aria-label if Tier 1 attributes are missing', () => {
    const html = '<div><button aria-label="Submit Form">Click</button></div>';
    const dom = new JSDOM(html);
    const button = dom.window.document.querySelector('button')!;

    const selector = SelectorEval.getBestSelector(button);
    expect(selector.value).toBe('[aria-label="Submit Form"]');
    expect(selector.strategy).toBe(2); // Tier 2
  });

  it('should fallback to ID if no semantic attributes', () => {
    const html = '<div><button id="unique-id">Click</button></div>';
    const dom = new JSDOM(html);
    const button = dom.window.document.querySelector('button')!;

    const selector = SelectorEval.getBestSelector(button);
    expect(selector.value).toBe('#unique-id');
    expect(selector.strategy).toBe(1); // Tier 1 (ID is Tier 1)
  });
});
