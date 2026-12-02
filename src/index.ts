import { createHttpMcpApp } from './http/app.js';
import { SERVER_NAME, SERVER_VERSION } from './mcp/createServer.js';

const port = Number(process.env.PORT) || 8080;
const host = process.env.HOST ?? '0.0.0.0';

const server = createHttpMcpApp();

server.listen(port, host, () => {
  console.log(
    JSON.stringify({
      event: 'server_started',
      name: SERVER_NAME,
      version: SERVER_VERSION,
      url: `http://${host}:${port}/mcp`,
      healthz: `http://${host}:${port}/healthz`,
      mode: 'stateless-read-only',
    }),
  );
});

function shutdown(signal: string) {
  console.log(JSON.stringify({ event: 'server_shutting_down', signal }));
  server.close(() => {
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 5000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
