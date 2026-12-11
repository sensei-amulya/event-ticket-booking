import { CreateEventInput } from '../services/eventService';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Generates future-dated demo events across all supported categories. */
export function buildDemoEvents(now: number = Date.now()): CreateEventInput[] {
  return [
    {
      eventCode: 'CONF-2026',
      name: 'TypeScript & Node Summit',
      venue: 'Grand Convention Center',
      category: 'conference',
      dateTime: new Date(now + 10 * DAY_MS),
      ticketPrice: 79,
      seatsAvailable: 120,
    },
    {
      eventCode: 'CONC-2026',
      name: 'Midnight Jazz & Soul Live',
      venue: 'Blue Note Arena',
      category: 'concert',
      dateTime: new Date(now + 5 * DAY_MS),
      ticketPrice: 45,
      seatsAvailable: 12,
    },
    {
      eventCode: 'SPRT-2026',
      name: 'City Derby Finals',
      venue: 'Metro Stadium',
      category: 'sports',
      dateTime: new Date(now + 14 * DAY_MS),
      ticketPrice: 65,
      seatsAvailable: 250,
    },
    {
      eventCode: 'THTR-2026',
      name: 'The Phantom Symphony',
      venue: 'Royal Opera House',
      category: 'theatre',
      dateTime: new Date(now + 21 * DAY_MS),
      ticketPrice: 95,
      seatsAvailable: 40,
    },
    {
      eventCode: 'CONC-2027',
      name: 'Indie Rock Festival',
      venue: 'Sunset Amphitheatre',
      category: 'concert',
      dateTime: new Date(now + 30 * DAY_MS),
      ticketPrice: 55,
      seatsAvailable: 0,
    },
    {
      eventCode: 'CONF-2027',
      name: 'AI Systems Workshop',
      venue: 'Innovation Hub',
      category: 'conference',
      dateTime: new Date(now + 7 * DAY_MS),
      ticketPrice: 120,
      seatsAvailable: 8,
    },
  ];
}
