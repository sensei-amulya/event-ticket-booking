import request from 'supertest';
import app from '../../src/app';
import { clearTestDB, setupTestDB, teardownTestDB } from '../helpers/db';
import { registerAndGetToken, seedEvent } from '../helpers/fixtures';

beforeAll(async () => {
  await setupTestDB();
});

beforeEach(async () => {
  await clearTestDB();
});

afterAll(async () => {
  await teardownTestDB();
});

describe('Events API (/api/events)', () => {
  it('requires authentication to list events', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });

  describe('POST /api/events', () => {
    it('allows an admin to create a new event', async () => {
      const { token } = await registerAndGetToken('admin');
      const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          eventCode: 'CONF-2026',
          name: 'Node Summit',
          venue: 'Grand Hall',
          category: 'conference',
          dateTime: futureDate,
          ticketPrice: 75,
          seatsAvailable: 120,
        });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        eventCode: 'CONF-2026',
        name: 'Node Summit',
        venue: 'Grand Hall',
        category: 'conference',
        ticketPrice: 75,
        seatsAvailable: 120,
      });
    });

    it('rejects event creation by a non-admin user with 403', async () => {
      const { token } = await registerAndGetToken('user');
      const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          eventCode: 'CONF-2026',
          name: 'Node Summit',
          venue: 'Grand Hall',
          category: 'conference',
          dateTime: futureDate,
          ticketPrice: 75,
          seatsAvailable: 120,
        });

      expect(res.status).toBe(403);
    });

    it('rejects creating an event with a duplicate eventCode', async () => {
      const { token } = await registerAndGetToken('admin');
      await seedEvent({ eventCode: 'DUP-100' });

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          eventCode: 'DUP-100',
          name: 'Another Show',
          venue: 'City Arena',
          category: 'concert',
          dateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          ticketPrice: 40,
          seatsAvailable: 50,
        });

      expect(res.status).toBe(409);
    });
  });

  describe('PUT /api/events/:id', () => {
    it('allows an admin to update an event', async () => {
      const { token } = await registerAndGetToken('admin');
      const event = await seedEvent({ eventCode: 'UPD-100', name: 'Old Name' });

      const res = await request(app)
        .put(`/api/events/${event.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Updated Name', ticketPrice: 90 });

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Updated Name');
      expect(res.body.ticketPrice).toBe(90);
    });

    it('rejects updating an event with another event’s eventCode', async () => {
      const { token } = await registerAndGetToken('admin');
      await seedEvent({ eventCode: 'CODE-A' });
      const eventB = await seedEvent({ eventCode: 'CODE-B' });

      const res = await request(app)
        .put(`/api/events/${eventB.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ eventCode: 'CODE-A' });

      expect(res.status).toBe(409);
    });

    it('returns 404 when updating a non-existent event', async () => {
      const { token } = await registerAndGetToken('admin');

      const res = await request(app)
        .put('/api/events/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Ghost Event' });

      expect(res.status).toBe(404);
    });
  });

  // TODO (Phase 2B - RED): Add tests for:
  // - GET /api/events returns only upcoming events sorted by dateTime
  // - GET /api/events/search filters by name, venue, category, date range, price range
  // - DELETE /api/events/:id (Admin only, 204; 404 if missing)
  // - POST /api/events/:id/add-seats (Admin only, rejects <= 0 or non-integer, increments seats)
});

