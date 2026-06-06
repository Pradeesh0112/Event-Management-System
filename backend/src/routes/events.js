import { pool } from '../db/pool.js';

export async function eventRoutes(fastify) {
  fastify.get('/', async () => {
    const { rows } = await pool.query(
      `SELECT e.*, u.name AS creator_name,
              COUNT(r.id)::int AS registration_count
       FROM events e
       LEFT JOIN users u ON e.created_by = u.id
       LEFT JOIN registrations r ON r.event_id = e.id
       GROUP BY e.id, u.name
       ORDER BY e.event_date ASC`
    );
    return { events: rows };
  });

  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params;

    const { rows } = await pool.query(
      `SELECT e.*, u.name AS creator_name,
              COUNT(r.id)::int AS registration_count
       FROM events e
       LEFT JOIN users u ON e.created_by = u.id
       LEFT JOIN registrations r ON r.event_id = e.id
       WHERE e.id = $1
       GROUP BY e.id, u.name`,
      [id]
    );

    if (!rows[0]) {
      return reply.code(404).send({ error: 'Event not found.' });
    }

    return { event: rows[0] };
  });

  fastify.post('/', { preHandler: [fastify.authenticate] }, async (request, reply) => {
    const { title, description, event_date, location, capacity } = request.body ?? {};

    if (!title?.trim() || !event_date) {
      return reply.code(400).send({ error: 'Title and event date are required.' });
    }

    const { rows } = await pool.query(
      `INSERT INTO events (title, description, event_date, location, capacity, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        title.trim(),
        description?.trim() || null,
        event_date,
        location?.trim() || null,
        capacity ?? 100,
        request.user.id,
      ]
    );

    return reply.code(201).send({ event: rows[0] });
  });

  fastify.put('/:id', { preHandler: [fastify.authenticate] }, async (request, reply) => {
    const { id } = request.params;
    const { title, description, event_date, location, capacity } = request.body ?? {};

    const existing = await pool.query('SELECT created_by FROM events WHERE id = $1', [id]);
    if (!existing.rows[0]) {
      return reply.code(404).send({ error: 'Event not found.' });
    }
    if (existing.rows[0].created_by !== request.user.id) {
      return reply.code(403).send({ error: 'You can only edit your own events.' });
    }

    const { rows } = await pool.query(
      `UPDATE events
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           event_date = COALESCE($3, event_date),
           location = COALESCE($4, location),
           capacity = COALESCE($5, capacity)
       WHERE id = $6
       RETURNING *`,
      [
        title?.trim(),
        description?.trim(),
        event_date,
        location?.trim(),
        capacity,
        id,
      ]
    );

    return { event: rows[0] };
  });

  fastify.delete('/:id', { preHandler: [fastify.authenticate] }, async (request, reply) => {
    const { id } = request.params;

    const existing = await pool.query('SELECT created_by FROM events WHERE id = $1', [id]);
    if (!existing.rows[0]) {
      return reply.code(404).send({ error: 'Event not found.' });
    }
    if (existing.rows[0].created_by !== request.user.id) {
      return reply.code(403).send({ error: 'You can only delete your own events.' });
    }

    await pool.query('DELETE FROM events WHERE id = $1', [id]);
    return reply.code(204).send();
  });

  fastify.post('/:id/register', { preHandler: [fastify.authenticate] }, async (request, reply) => {
    const { id } = request.params;

    const eventResult = await pool.query(
      `SELECT e.id, e.capacity,
              COUNT(r.id)::int AS registration_count
       FROM events e
       LEFT JOIN registrations r ON r.event_id = e.id
       WHERE e.id = $1
       GROUP BY e.id`,
      [id]
    );

    const event = eventResult.rows[0];
    if (!event) {
      return reply.code(404).send({ error: 'Event not found.' });
    }

    if (event.registration_count >= event.capacity) {
      return reply.code(409).send({ error: 'Event is at full capacity.' });
    }

    try {
      await pool.query(
        'INSERT INTO registrations (user_id, event_id) VALUES ($1, $2)',
        [request.user.id, id]
      );
      return reply.code(201).send({ message: 'Registered successfully.' });
    } catch (err) {
      if (err.code === '23505') {
        return reply.code(409).send({ error: 'Already registered for this event.' });
      }
      throw err;
    }
  });

  fastify.delete('/:id/register', { preHandler: [fastify.authenticate] }, async (request, reply) => {
    const { id } = request.params;

    const result = await pool.query(
      'DELETE FROM registrations WHERE user_id = $1 AND event_id = $2',
      [request.user.id, id]
    );

    if (result.rowCount === 0) {
      return reply.code(404).send({ error: 'Registration not found.' });
    }

    return reply.code(204).send();
  });
}
