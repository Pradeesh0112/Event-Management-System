import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import dotenv from 'dotenv';
import { authRoutes } from './routes/auth.js';
import { eventRoutes } from './routes/events.js';

dotenv.config();

const fastify = Fastify({ logger: true });

await fastify.register(cors, {
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
});

await fastify.register(jwt, {
  secret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
});

fastify.decorate('authenticate', async (request, reply) => {
  try {
    await request.jwtVerify();
  } catch {
    reply.code(401).send({ error: 'Unauthorized.' });
  }
});

fastify.get('/api/health', async () => ({ status: 'ok' }));

await fastify.register(authRoutes, { prefix: '/api/auth' });
await fastify.register(eventRoutes, { prefix: '/api/events' });

fastify.setErrorHandler((error, _request, reply) => {
  fastify.log.error(error);
  reply.code(500).send({ error: 'Internal server error.' });
});

const port = Number(process.env.PORT) || 3001;

try {
  await fastify.listen({ port, host: '0.0.0.0' });
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}
