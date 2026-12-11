import { buildDemoEvents } from '../data/demoEvents';
import { Event, IEvent } from '../models/Event';
import { BadRequestError, ConflictError, NotFoundError } from '../utils/errors';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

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
    return Event.find({ dateTime: { $gt: new Date() } }).sort({ dateTime: 1 });
  }

  async searchEvents(filter: SearchEventsFilter): Promise<IEvent[]> {
    const query: Record<string, unknown> = {};

    if (filter.name?.trim()) {
      query.name = new RegExp(escapeRegex(filter.name.trim()), 'i');
    }

    if (filter.venue?.trim()) {
      query.venue = new RegExp(escapeRegex(filter.venue.trim()), 'i');
    }

    if (filter.category?.trim()) {
      query.category = filter.category.trim().toLowerCase();
    }

    if (filter.startDate || filter.endDate) {
      const dateQuery: Record<string, Date> = {};
      if (filter.startDate) {
        if (Number.isNaN(filter.startDate.getTime())) {
          throw new BadRequestError('Invalid startDate filter');
        }
        dateQuery.$gte = filter.startDate;
      }
      if (filter.endDate) {
        if (Number.isNaN(filter.endDate.getTime())) {
          throw new BadRequestError('Invalid endDate filter');
        }
        dateQuery.$lte = filter.endDate;
      }
      query.dateTime = dateQuery;
    }

    if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
      const priceQuery: Record<string, number> = {};
      if (filter.minPrice !== undefined) {
        if (Number.isNaN(filter.minPrice)) {
          throw new BadRequestError('Invalid minPrice filter');
        }
        priceQuery.$gte = filter.minPrice;
      }
      if (filter.maxPrice !== undefined) {
        if (Number.isNaN(filter.maxPrice)) {
          throw new BadRequestError('Invalid maxPrice filter');
        }
        priceQuery.$lte = filter.maxPrice;
      }
      query.ticketPrice = priceQuery;
    }

    return Event.find(query).sort({ dateTime: 1 });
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

  async deleteEvent(eventId: string): Promise<void> {
    const deleted = await Event.findByIdAndDelete(eventId);
    if (!deleted) {
      throw new NotFoundError('Event not found');
    }
  }

  async addSeats(eventId: string, seats: number): Promise<IEvent> {
    if (!Number.isInteger(seats) || seats < 1) {
      throw new BadRequestError('Seats must be a whole number of at least 1');
    }

    const updated = await Event.findByIdAndUpdate(
      eventId,
      { $inc: { seatsAvailable: seats } },
      { new: true }
    );

    if (!updated) {
      throw new NotFoundError('Event not found');
    }

    return updated;
  }

  /** Idempotently inserts demo events that do not already exist by eventCode. */
  async seedDemoEvents(): Promise<{
    insertedCount: number;
    skippedCount: number;
    events: IEvent[];
  }> {
    const demoEvents = buildDemoEvents();
    const codes = demoEvents.map((e) => e.eventCode);
    const existing = await Event.find({ eventCode: { $in: codes } }).select('eventCode');
    const existingCodes = new Set(existing.map((e) => e.eventCode));

    const toInsert = demoEvents.filter((e) => !existingCodes.has(e.eventCode));
    const inserted = toInsert.length > 0 ? await Event.insertMany(toInsert) : [];

    return {
      insertedCount: inserted.length,
      skippedCount: demoEvents.length - inserted.length,
      events: inserted,
    };
  }
}

export const eventService = new EventService();
