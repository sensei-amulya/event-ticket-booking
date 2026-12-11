import { Booking, IBooking } from '../models/Booking';
import { Event } from '../models/Event';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors';

export class BookingService {
  /** Books tickets for an upcoming event using an atomic seat decrement. */
  async bookTickets(userId: string, eventId: string, tickets: number): Promise<IBooking> {
    if (!Number.isInteger(tickets) || tickets < 1) {
      throw new BadRequestError('Tickets must be a whole number of at least 1');
    }

    const now = new Date();
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        dateTime: { $gt: now },
        seatsAvailable: { $gte: tickets },
      },
      { $inc: { seatsAvailable: -tickets } },
      { new: true }
    );

    if (!updatedEvent) {
      const event = await Event.findById(eventId);
      if (!event) {
        throw new NotFoundError('Event not found');
      }
      if (event.dateTime <= now) {
        throw new BadRequestError('Cannot book tickets for a past event');
      }
      throw new BadRequestError('Not enough seats available');
    }

    try {
      return await Booking.create({
        userId,
        eventId: updatedEvent._id,
        tickets,
        totalPrice: updatedEvent.ticketPrice * tickets,
        bookedAt: now,
        status: 'confirmed',
      });
    } catch (err) {
      // Compensate reserved seats if persisting the booking record fails
      await Event.findByIdAndUpdate(eventId, { $inc: { seatsAvailable: tickets } });
      throw err;
    }
  }

  /** Returns all bookings for the logged-in user, populated with event details. */
  async getUserBookings(userId: string): Promise<IBooking[]> {
    return Booking.find({ userId })
      .populate('eventId')
      .sort({ bookedAt: -1 });
  }

  /** Cancels a confirmed booking before the event starts and restores seats. */
  async cancelBooking(userId: string, bookingId: string): Promise<IBooking> {
    const existing = await Booking.findById(bookingId);
    if (!existing) {
      throw new NotFoundError('Booking not found');
    }

    if (existing.userId.toString() !== userId) {
      throw new ForbiddenError('You can only cancel your own bookings');
    }

    const event = await Event.findById(existing.eventId);
    if (!event) {
      throw new NotFoundError('Associated event not found');
    }

    if (event.dateTime <= new Date()) {
      throw new BadRequestError('Cannot cancel a booking after the event has started');
    }

    const cancelled = await Booking.findOneAndUpdate(
      { _id: bookingId, userId, status: 'confirmed' },
      { $set: { status: 'cancelled' } },
      { new: true }
    );

    if (!cancelled) {
      throw new BadRequestError('Booking is already cancelled');
    }

    await Event.findByIdAndUpdate(event._id, {
      $inc: { seatsAvailable: cancelled.tickets },
    });

    return cancelled;
  }
}

export const bookingService = new BookingService();
