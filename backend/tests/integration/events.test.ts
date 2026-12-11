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

  describe('GET /api/events', () => {
    it('returns only upcoming events sorted by dateTime ascending', async () => {
      const { token } = await registerAndGetToken('user');
      const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const laterDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
      const soonerDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);

      await seedEvent({ eventCode: 'PAST-1', name: 'Past Show', dateTime: pastDate });
      await seedEvent({ eventCode: 'FUT-2', name: 'Later Show', dateTime: laterDate });
      await seedEvent({ eventCode: 'FUT-1', name: 'Sooner Show', dateTime: soonerDate });

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body.map((e: { eventCode: string }) => e.eventCode)).toEqual(['FUT-1', 'FUT-2']);
    });
  });

  describe('GET /api/events/search', () => {
    it('filters events by name, venue, category, date range, and price range', async () => {
      const { token } = await registerAndGetToken('user');
      const day3 = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
      const day8 = new Date(Date.now() + 8 * 24 * 60 * 60 * 1000);

      await seedEvent({
        eventCode: 'JAZZ-1',
        name: 'Midnight Jazz Night',
        venue: 'Blue Note Club',
        category: 'concert',
        dateTime: day3,
        ticketPrice: 45,
      });
      await seedEvent({
        eventCode: 'ROCK-1',
        name: 'Rock Stadium Tour',
        venue: 'Metro Arena',
        category: 'concert',
        dateTime: day8,
        ticketPrice: 120,
      });
      await seedEvent({
        eventCode: 'TECH-1',
        name: 'JS Conf',
        venue: 'Convention Center',
        category: 'conference',
        dateTime: day3,
        ticketPrice: 80,
      });

      const byName = await request(app)
        .get('/api/events/search?name=jazz')
        .set('Authorization', `Bearer ${token}`);
      expect(byName.status).toBe(200);
      expect(byName.body).toHaveLength(1);
      expect(byName.body[0].eventCode).toBe('JAZZ-1');

      const byCategoryAndPrice = await request(app)
        .get('/api/events/search?category=concert&minPrice=50&maxPrice=150')
        .set('Authorization', `Bearer ${token}`);
      expect(byCategoryAndPrice.status).toBe(200);
      expect(byCategoryAndPrice.body).toHaveLength(1);
      expect(byCategoryAndPrice.body[0].eventCode).toBe('ROCK-1');

      const byVenueAndDate = await request(app)
        .get(
          `/api/events/search?venue=convention&startDate=${new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()}&endDate=${new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString()}`
        )
        .set('Authorization', `Bearer ${token}`);
      expect(byVenueAndDate.status).toBe(200);
      expect(byVenueAndDate.body).toHaveLength(1);
      expect(byVenueAndDate.body[0].eventCode).toBe('TECH-1');
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('allows an admin to delete an event and returns 404 if missing', async () => {
      const { token: adminToken } = await registerAndGetToken('admin');
      const { token: userToken } = await registerAndGetToken('user');
      const event = await seedEvent({ eventCode: 'DEL-1' });

      const forbidden = await request(app)
        .delete(`/api/events/${event.id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(forbidden.status).toBe(403);

      const deleted = await request(app)
        .delete(`/api/events/${event.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(deleted.status).toBe(204);

      const missing = await request(app)
        .delete(`/api/events/${event.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(missing.status).toBe(404);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('allows an admin to add seats and rejects invalid seat counts', async () => {
      const { token: adminToken } = await registerAndGetToken('admin');
      const { token: userToken } = await registerAndGetToken('user');
      const event = await seedEvent({ eventCode: 'SEAT-1', seatsAvailable: 20 });

      const forbidden = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 10 });
      expect(forbidden.status).toBe(403);

      const zeroRes = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 0 });
      expect(zeroRes.status).toBe(400);

      const floatRes = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 5.5 });
      expect(floatRes.status).toBe(400);

      const okRes = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 30 });
      expect(okRes.status).toBe(200);
      expect(okRes.body.seatsAvailable).toBe(50);
    });
  });

  describe('POST /api/events/seed', () => {
    it('allows an admin to idempotently seed demo events and blocks non-admins', async () => {
      const { token: adminToken } = await registerAndGetToken('admin');
      const { token: userToken } = await registerAndGetToken('user');

      const forbidden = await request(app)
        .post('/api/events/seed')
        .set('Authorization', `Bearer ${userToken}`);
      expect(forbidden.status).toBe(403);

      const firstSeed = await request(app)
        .post('/api/events/seed')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(firstSeed.status).toBe(200);
      expect(firstSeed.body.insertedCount).toBe(6);
      expect(firstSeed.body.skippedCount).toBe(0);

      const secondSeed = await request(app)
        .post('/api/events/seed')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(secondSeed.status).toBe(200);
      expect(secondSeed.body.insertedCount).toBe(0);
      expect(secondSeed.body.skippedCount).toBe(6);
    });
  });
});

