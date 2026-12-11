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

describe('Bookings API (/api/events/:id/book & /api/bookings)', () => {
  it('requires authentication to view bookings', async () => {
    const res = await request(app).get('/api/bookings/me');
    expect(res.status).toBe(401);
  });

  // TODO (Phase 3A - RED): Add tests for:
  // - Booking valid tickets creates a confirmed booking with totalPrice and decrements seatsAvailable
  // - Rejects tickets <= 0, non-integers (e.g. 1.5), or tickets > seatsAvailable without changing seats
  // - Rejects booking a past event
  // - Returns 404 for unknown event

  // TODO (Phase 3B - RED): Add tests for:
  // - GET /api/bookings/me returns only logged-in user's bookings
  // - Owner can cancel confirmed booking before event starts and seats are returned
  // - Non-owner cannot cancel (403)
  // - Cannot cancel an already-cancelled booking (400) or after event starts (400)
});
