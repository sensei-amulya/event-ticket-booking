import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { eventService } from '../services/eventService';

const createEventSchema = z.object({
  eventCode: z.string().min(1, 'Event code is required'),
  name: z.string().min(1, 'Name is required'),
  venue: z.string().min(1, 'Venue is required'),
  category: z.string().min(1, 'Category is required'),
  dateTime: z.coerce.date(),
  ticketPrice: z.number().min(0, 'Ticket price must be non-negative'),
  seatsAvailable: z.number().int().min(0, 'Seats available must be a non-negative integer'),
});

const updateEventSchema = createEventSchema.partial();

const addSeatsSchema = z.object({
  seats: z.number(),
});

export async function createEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = createEventSchema.parse(req.body);
    const event = await eventService.createEvent(parsed);
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
}

export async function listUpcomingEvents(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const events = await eventService.listUpcomingEvents();
    res.status(200).json(events);
  } catch (err) {
    next(err);
  }
}

export async function searchEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, venue, category, startDate, endDate, minPrice, maxPrice } = req.query;
    const events = await eventService.searchEvents({
      name: typeof name === 'string' ? name : undefined,
      venue: typeof venue === 'string' ? venue : undefined,
      category: typeof category === 'string' ? category : undefined,
      startDate: typeof startDate === 'string' ? new Date(startDate) : undefined,
      endDate: typeof endDate === 'string' ? new Date(endDate) : undefined,
      minPrice: typeof minPrice === 'string' ? Number(minPrice) : undefined,
      maxPrice: typeof maxPrice === 'string' ? Number(maxPrice) : undefined,
    });
    res.status(200).json(events);
  } catch (err) {
    next(err);
  }
}

export async function updateEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = updateEventSchema.parse(req.body);
    const event = await eventService.updateEvent(String(req.params.id), parsed);
    res.status(200).json(event);
  } catch (err) {
    next(err);
  }
}

export async function deleteEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await eventService.deleteEvent(String(req.params.id));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function addSeats(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = addSeatsSchema.parse(req.body);
    const event = await eventService.addSeats(String(req.params.id), parsed.seats);
    res.status(200).json(event);
  } catch (err) {
    next(err);
  }
}

export async function seedEvents(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await eventService.seedDemoEvents();
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
