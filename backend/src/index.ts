import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { randomUUID } from 'node:crypto';

const server = Fastify({ logger: true });

await server.register(cors, { origin: false });
await server.register(rateLimit, { max: 60, timeWindow: '1 minute' });

server.addHook('onRequest', async (request, reply) => {
  const header = request.headers['x-correlation-id'];
  const correlationId = Array.isArray(header) ? header[0] : header;
  reply.header('x-correlation-id', correlationId ?? randomUUID());
});

server.get('/v1/health', async () => {
  return { status: 'ok' };
});

const port = Number(process.env.PORT || 3000);
try {
  await server.listen({ port, host: '0.0.0.0' });
  server.log.info(`Server listening on http://0.0.0.0:${port}`);
} catch (err) {
  server.log.error(err);
  process.exit(1);
}

