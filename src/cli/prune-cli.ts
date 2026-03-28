import { Command } from 'commander';
import { DOMPruner } from '../core/dom-pruner.js';
import fs from 'fs';

const program = new Command();

program
  .name('prune-cli')
  .description('CLI to prune HTML DOM')
  .version('1.0.0')
  .argument('<file>', 'Input HTML file')
  .option('-o, --output <file>', 'Output file', 'pruned.html')
  .action((file, options) => {
    try {
      const html = fs.readFileSync(file, 'utf-8');
      const pruned = DOMPruner.prune(html);

      if (options.output) {
        fs.writeFileSync(options.output, pruned);
        console.log(`Pruned HTML written to ${options.output}`);
      } else {
        console.log(pruned);
      }

      const reduction = (1 - pruned.length / html.length) * 100;
      console.log(`Reduction: ${reduction.toFixed(2)}%`);
    } catch (error: any) {
      console.error(`Error: ${error.message}`);
      process.exit(1);
    }
  });

program.parse();
