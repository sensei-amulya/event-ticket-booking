import request from 'supertest';
import app from '../../src/app';
import { Event, IEvent } from '../../src/models/Event';
import { UserRole } from '../../src/models/User';

export async function registerAndGetToken(
  role: UserRole = 'user',
  email = `${role}-${Date.now()}@example.com`
): Promise<{ token: string; userId: string }> {
  const res = await request(app).post('/api/auth/register').send({
    name: `Test ${role}`,
    email,
    password: 'password123',
    role,
  });
  return { token: res.body.token, userId: res.body.user.id };
}

export async function seedEvent(overrides: Partial<IEvent> = {}): Promise<IEvent> {
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return Event.create({
    eventCode: `EVT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    name: 'Sample Tech Conference',
    venue: 'Main Auditorium',
    category: 'conference',
    dateTime: futureDate,
    ticketPrice: 50,
    seatsAvailable: 100,
    ...overrides,
  });
}
