import { IEvent } from '../models/Event';
import { AppError } from '../utils/errors';

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
}

export type UpdateEventInput = Partial<CreateEventInput>;

export interface SearchEventsFilter {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: Date;
  endDate?: Date;
  minPrice?: number;
  maxPrice?: number;
}

export class EventService {
  /**
   * Create a new event.
   * TODO (Phase 2A): Enforce unique eventCode (throw ConflictError if it already exists).
   */
  async createEvent(_input: CreateEventInput): Promise<IEvent> {
    throw new AppError('Not implemented: createEvent', 501);
  }

  /**
   * List all upcoming events (dateTime > now), sorted by dateTime ascending.
   * TODO (Phase 2B): Implement upcoming events query.
   */
  async listUpcomingEvents(): Promise<IEvent[]> {
    throw new AppError('Not implemented: listUpcomingEvents', 501);
  }

  /**
   * Search events by name, venue, category, date range, or price range.
   * TODO (Phase 2B): Build dynamic MongoDB filter query.
   */
  async searchEvents(_filter: SearchEventsFilter): Promise<IEvent[]> {
    throw new AppError('Not implemented: searchEvents', 501);
  }

  /**
   * Update an existing event's details.
   * TODO (Phase 2A): Enforce unique eventCode across other events; throw NotFoundError if missing.
   */
  async updateEvent(_eventId: string, _input: UpdateEventInput): Promise<IEvent> {
    throw new AppError('Not implemented: updateEvent', 501);
  }

  /**
   * Delete an event by ID.
   * TODO (Phase 2B): Delete event and throw NotFoundError if it does not exist.
   */
  async deleteEvent(_eventId: string): Promise<void> {
    throw new AppError('Not implemented: deleteEvent', 501);
  }

  /**
   * Add seats to an existing event.
   * TODO (Phase 2B): Validate positive integer seats and increment seatsAvailable atomically.
   */
  async addSeats(_eventId: string, _seats: number): Promise<IEvent> {
    throw new AppError('Not implemented: addSeats', 501);
  }
}

export const eventService = new EventService();
