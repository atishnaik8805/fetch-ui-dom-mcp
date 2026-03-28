import { Command } from 'commander';
import { CDPClient } from '../core/cdp-client.js';
import { fetchDomTool } from '../server/tools/fetch-dom.js';
import { Logger, LogLevel } from '../core/logger.js';

const program = new Command();

program
  .name('fetch-cli')
  .description('CLI to fetch DOM from active browser tab')
  .version('1.0.0')
  .option('-p, --port <number>', 'CDP port', '9222')
  .option('-t, --timeout <number>', 'Network idle timeout', '5000')
  .option('-q, --quiet', 'Disable logging', false)
  .option('-j, --json', 'Output raw JSON', false)
  .action(async (options) => {
    if (options.quiet) {
      Logger.setLevel(LogLevel.ERROR);
    }

    const cdpClient = new CDPClient({
      host: 'localhost',
      port: parseInt(options.port),
    });

    try {
      const result = await fetchDomTool(cdpClient, {
        timeout: parseInt(options.timeout),
      });

      if (options.json) {
        console.log(result.content[0].text);
      } else {
        const data = JSON.parse(result.content[0].text);
        console.log(`URL: ${data.url}`);
        console.log(`Status: ${data.status}`);
        console.log('-- DOM --');
        console.log(data.dom.substring(0, 500) + (data.dom.length > 500 ? '...' : ''));
      }

      await cdpClient.disconnect();
      process.exit(0);
    } catch (error: any) {
      console.error(`Error: ${error.message}`);
      process.exit(1);
    }
  });

program.parse();
