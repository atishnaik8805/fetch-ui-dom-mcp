import { Command } from 'commander';
import { SelectorEval } from '../core/selector-eval.js';
import { JSDOM } from 'jsdom';
import fs from 'fs';

const program = new Command();

program
  .name('select-cli')
  .description('CLI to identify elements in HTML')
  .version('1.0.0')
  .argument('<file>', 'Input HTML file')
  .argument('<selector>', 'CSS selector of the element to analyze')
  .action((file, selector) => {
    try {
      const html = fs.readFileSync(file, 'utf-8');
      const dom = new JSDOM(html);
      const element = dom.window.document.querySelector(selector);

      if (!element) {
        console.error(`Element not found: ${selector}`);
        process.exit(1);
      }

      const bestSelector = SelectorEval.getBestSelector(element);
      console.log('--- Best Selector ---');
      console.log(JSON.stringify(bestSelector, null, 2));
    } catch (error: any) {
      console.error(`Error: ${error.message}`);
      process.exit(1);
    }
  });

program.parse();
