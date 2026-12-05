import { createServer, type ServerResponse } from 'node:http';
import { createRepository } from './repository.js';

const {
  API_HOST = '127.0.0.1',
  API_PORT = '3000',
} = process.env;

const apiPort = parsePort(API_PORT, 'API_PORT');
const repository = createRepository();

function parsePort(value: string, name: string): number {
  const port = Number(value);
  if (!/^\d+$/.test(value) || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Set ${name} to a port between 1 and 65535.`);
  }
  return port;
}

function sendJson(response: ServerResponse, status: number, payload: object): void {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  response.end(JSON.stringify(payload));
}

const server = createServer({ requestTimeout: 10_000, headersTimeout: 5_000 }, async (request, response) => {
  if (request.method === 'GET' && request.url === '/healthz') {
    sendJson(response, 200, { status: 'ok' });
    return;
  }

  if (request.method === 'GET' && request.url === '/readyz') {
    try {
      await repository.checkConnection();
      sendJson(response, 200, { status: 'ok' });
    } catch {
      sendJson(response, 503, { status: 'unavailable' });
    }
    return;
  }

  sendJson(response, 404, { error: 'not found' });
});

function shutdown(): void {
  server.close(() => {
    void repository.close().catch(() => {
      process.exitCode = 1;
    });
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
server.listen(apiPort, API_HOST);
