import { describe, it, expect, vi, beforeEach } from 'vitest';
import CDP from 'chrome-remote-interface';
import { CDPClient } from '../../src/core/cdp-client.js';

vi.mock('chrome-remote-interface');

describe('CDPClient', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should connect to the active tab', async () => {
    const mockList = [
      { type: 'page', webSocketDebuggerUrl: 'ws://localhost:9222/1', title: 'Test Page' },
    ];
    (CDP.List as any).mockResolvedValue(mockList);

    const mockClient = {
      Page: { enable: vi.fn().mockResolvedValue({}) },
      Runtime: { enable: vi.fn().mockResolvedValue({}) },
      Network: { enable: vi.fn().mockResolvedValue({}) },
      on: vi.fn(),
      close: vi.fn(),
    };
    (CDP as any).mockResolvedValue(mockClient);

    const client = new CDPClient();
    await client.connect();

    expect(CDP.List).toHaveBeenCalled();
    expect(CDP).toHaveBeenCalledWith({ target: 'ws://localhost:9222/1' });
    expect(mockClient.Page.enable).toHaveBeenCalled();
  });

  it('should throw error if no active tab found', async () => {
    (CDP.List as any).mockResolvedValue([]);

    const client = new CDPClient();
    await expect(client.connect()).rejects.toThrow('No active tab found');
  });
});
