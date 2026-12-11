import { McpServer } from '@modelcontextprotocol/server';
import { createServer } from './createServer.js';

describe('createServer', () => {
  it('tạo McpServer v2', () => {
    expect(createServer()).toBeInstanceOf(McpServer);
  });
});
