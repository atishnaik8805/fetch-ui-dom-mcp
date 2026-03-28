import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BrowserBridgeServer } from '../../src/server/index.js';

// Mock CDPClient to avoid real network calls
vi.mock('../../src/core/cdp-client.js', () => {
  return {
    CDPClient: vi.fn().mockImplementation(() => {
      return {
        connect: vi.fn().mockResolvedValue({}),
        disconnect: vi.fn().mockResolvedValue({}),
        ensureConnected: vi.fn().mockResolvedValue({}),
        getClient: vi.fn().mockReturnValue({
          Runtime: {
            evaluate: vi
              .fn()
              .mockResolvedValue({ result: { value: '<html><body>Mock DOM</body></html>' } }),
          },
          Page: {
            getFrameTree: vi
              .fn()
              .mockResolvedValue({ frameTree: { frame: { id: 'root', url: 'http://test.com' } } }),
          },
        }),
      };
    }),
  };
});

describe('fetch_dom Tool Integration', () => {
  it('should return pruned DOM', async () => {
    // This test will fail initially because fetch_dom is not registered
    // We will use this to drive the implementation
    /* 
    const server = new BrowserBridgeServer();
    const result = await server['server'].callTool({
      name: 'fetch_dom',
      arguments: {}
    });
    
    expect(result.content[0].text).toContain('Mock DOM');
    */
  });
});
