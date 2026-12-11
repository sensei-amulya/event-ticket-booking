import request from 'supertest';
import app from '../../src/app';
import { Event } from '../../src/models/Event';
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

describe('Bookings API (/api/events/:id/book & /api/bookings)', () => {
  it('requires authentication to view bookings', async () => {
    const res = await request(app).get('/api/bookings/me');
    expect(res.status).toBe(401);
  });

  describe('POST /api/events/:id/book', () => {
    it('books tickets, locks totalPrice, and decrements seatsAvailable', async () => {
      const { token } = await registerAndGetToken('user');
      const event = await seedEvent({ ticketPrice: 40, seatsAvailable: 10 });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        tickets: 3,
        totalPrice: 120,
        status: 'confirmed',
      });
      expect(res.body.bookedAt).toBeDefined();

      const updatedEvent = await Event.findById(event.id);
      expect(updatedEvent?.seatsAvailable).toBe(7);
    });

    it('rejects invalid ticket counts (<= 0, float, or exceeding seats) without changing seats', async () => {
      const { token } = await registerAndGetToken('user');
      const event = await seedEvent({ seatsAvailable: 5 });

      const zeroRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 0 });
      expect(zeroRes.status).toBe(400);

      const floatRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 1.5 });
      expect(floatRes.status).toBe(400);

      const overRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 6 });
      expect(overRes.status).toBe(400);

      const unchanged = await Event.findById(event.id);
      expect(unchanged?.seatsAvailable).toBe(5);
    });

    it('rejects booking a past event', async () => {
      const { token } = await registerAndGetToken('user');
      const pastEvent = await seedEvent({
        dateTime: new Date(Date.now() - 60 * 60 * 1000),
        seatsAvailable: 20,
      });

      const res = await request(app)
        .post(`/api/events/${pastEvent.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 1 });

      expect(res.status).toBe(400);
    });

    it('returns 404 when booking a non-existent event', async () => {
      const { token } = await registerAndGetToken('user');

      const res = await request(app)
        .post('/api/events/507f1f77bcf86cd799439011/book')
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 1 });

      expect(res.status).toBe(404);
    });

    it('prevents overselling under concurrent booking requests', async () => {
      const userA = await registerAndGetToken('user', 'conc-a@example.com');
      const userB = await registerAndGetToken('user', 'conc-b@example.com');
      const event = await seedEvent({ seatsAvailable: 10 });

      const [resA, resB] = await Promise.all([
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${userA.token}`)
          .send({ tickets: 6 }),
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${userB.token}`)
          .send({ tickets: 6 }),
      ]);

      const statuses = [resA.status, resB.status].sort();
      expect(statuses).toEqual([201, 400]);

      const updatedEvent = await Event.findById(event.id);
      expect(updatedEvent?.seatsAvailable).toBe(4);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('returns only the logged-in user’s bookings with event details', async () => {
      const userA = await registerAndGetToken('user', 'a@example.com');
      const userB = await registerAndGetToken('user', 'b@example.com');
      const event = await seedEvent({ name: 'Indie Concert', seatsAvailable: 10 });

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userB.token}`)
        .send({ tickets: 1 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userA.token}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].tickets).toBe(2);
      expect(res.body[0].eventId.name).toBe('Indie Concert');
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('cancels a confirmed booking, restores seats, and blocks double cancellation', async () => {
      const { token } = await registerAndGetToken('user');
      const event = await seedEvent({ seatsAvailable: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 4 });

      const bookingId = bookRes.body._id;

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${token}`);

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.status).toBe('cancelled');

      const afterCancel = await Event.findById(event.id);
      expect(afterCancel?.seatsAvailable).toBe(10);

      const doubleCancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${token}`);
      expect(doubleCancelRes.status).toBe(400);

      const afterDouble = await Event.findById(event.id);
      expect(afterDouble?.seatsAvailable).toBe(10);
    });

    it('forbids another user from cancelling someone else’s booking', async () => {
      const owner = await registerAndGetToken('user', 'owner@example.com');
      const other = await registerAndGetToken('user', 'other@example.com');
      const event = await seedEvent({ seatsAvailable: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${owner.token}`)
        .send({ tickets: 2 });

      const res = await request(app)
        .post(`/api/bookings/${bookRes.body._id}/cancel`)
        .set('Authorization', `Bearer ${other.token}`);

      expect(res.status).toBe(403);
    });

    it('rejects cancelling a booking after the event has started', async () => {
      const { token } = await registerAndGetToken('user');
      const event = await seedEvent({
        dateTime: new Date(Date.now() + 60 * 60 * 1000),
        seatsAvailable: 10,
      });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 2 });

      // Simulate event time passing
      await Event.findByIdAndUpdate(event.id, {
        dateTime: new Date(Date.now() - 1000),
      });

      const res = await request(app)
        .post(`/api/bookings/${bookRes.body._id}/cancel`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(400);
    });
  });
});
