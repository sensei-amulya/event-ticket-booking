import { Event, IEvent } from '../models/Event';
import { AppError, ConflictError, NotFoundError } from '../utils/errors';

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
  private async ensureUniqueEventCode(eventCode: string, excludeEventId?: string): Promise<void> {
    const query: Record<string, unknown> = { eventCode };
    if (excludeEventId) {
      query._id = { $ne: excludeEventId };
    }

    const existing = await Event.findOne(query);
    if (existing) {
      throw new ConflictError(`Event code "${eventCode}" already exists`);
    }
  }

  async createEvent(input: CreateEventInput): Promise<IEvent> {
    const eventCode = input.eventCode.trim();
    await this.ensureUniqueEventCode(eventCode);

    return Event.create({
      ...input,
      eventCode,
    });
  }

  async listUpcomingEvents(): Promise<IEvent[]> {
    throw new AppError('Not implemented: listUpcomingEvents', 501);
  }


  async searchEvents(_filter: SearchEventsFilter): Promise<IEvent[]> {
    throw new AppError('Not implemented: searchEvents', 501);
  }

  async updateEvent(eventId: string, input: UpdateEventInput): Promise<IEvent> {
    const updates: UpdateEventInput = { ...input };

    if (updates.eventCode !== undefined) {
      updates.eventCode = updates.eventCode.trim();
      await this.ensureUniqueEventCode(updates.eventCode, eventId);
    }

    const updated = await Event.findByIdAndUpdate(eventId, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      throw new NotFoundError('Event not found');
    }

    return updated;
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
