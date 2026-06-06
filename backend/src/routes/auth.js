import bcrypt from 'bcryptjs';
import { pool } from '../db/pool.js';

export async function authRoutes(fastify) {
  fastify.post('/register', async (request, reply) => {
    const { name, email, password } = request.body ?? {};

    if (!name?.trim() || !email?.trim() || !password) {
      return reply.code(400).send({ error: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return reply.code(400).send({ error: 'Password must be at least 6 characters.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    try {
      const { rows } = await pool.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, name, email, created_at`,
        [name.trim(), email.trim().toLowerCase(), passwordHash]
      );

      const user = rows[0];
      const token = fastify.jwt.sign({ id: user.id, email: user.email });

      return reply.code(201).send({ user, token });
    } catch (err) {
      if (err.code === '23505') {
        return reply.code(409).send({ error: 'Email already registered.' });
      }
      throw err;
    }
  });

  fastify.post('/login', async (request, reply) => {
    const { email, password } = request.body ?? {};

    if (!email?.trim() || !password) {
      return reply.code(400).send({ error: 'Email and password are required.' });
    }

    const { rows } = await pool.query(
      'SELECT id, name, email, password_hash FROM users WHERE email = $1',
      [email.trim().toLowerCase()]
    );

    const user = rows[0];
    if (!user) {
      return reply.code(401).send({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return reply.code(401).send({ error: 'Invalid email or password.' });
    }

    const token = fastify.jwt.sign({ id: user.id, email: user.email });

    return {
      user: { id: user.id, name: user.name, email: user.email },
      token,
    };
  });

  fastify.get('/me', { preHandler: [fastify.authenticate] }, async (request) => {
    const { rows } = await pool.query(
      'SELECT id, name, email, created_at FROM users WHERE id = $1',
      [request.user.id]
    );
    return { user: rows[0] };
  });
}
