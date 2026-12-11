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

  // TODO (Phase 2A - RED): Add tests for:
  // - Admin creates an event (201)
  // - Non-admin cannot create an event (403)
  // - Duplicate eventCode on create returns 409
  // - Admin updates an event (200) and duplicate eventCode on update returns 409

  // TODO (Phase 2B - RED): Add tests for:
  // - GET /api/events returns only upcoming events sorted by dateTime
  // - GET /api/events/search filters by name, venue, category, date range, price range
  // - DELETE /api/events/:id (Admin only, 204; 404 if missing)
  // - POST /api/events/:id/add-seats (Admin only, rejects <= 0 or non-integer, increments seats)
});
