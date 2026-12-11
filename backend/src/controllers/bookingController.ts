import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { bookingService } from '../services/bookingService';

const bookTicketsSchema = z.object({
  tickets: z.number(),
});

export async function bookTickets(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = bookTicketsSchema.parse(req.body);
    const booking = await bookingService.bookTickets(
      req.user!.userId,
      String(req.params.id),
      parsed.tickets
    );
    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
}

export async function getUserBookings(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const bookings = await bookingService.getUserBookings(req.user!.userId);
    res.status(200).json(bookings);
  } catch (err) {
    next(err);
  }
}

export async function cancelBooking(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const booking = await bookingService.cancelBooking(req.user!.userId, String(req.params.id));
    res.status(200).json(booking);
  } catch (err) {
    next(err);
  }
}
