import { IBooking } from '../models/Booking';
import { AppError } from '../utils/errors';

export class BookingService {
  /**
   * Book tickets for an upcoming event.
   * TODO (Phase 3A):
   * 1. Validate tickets is an integer >= 1 (BadRequestError otherwise).
   * 2. Atomically decrement Event.seatsAvailable where dateTime > now and seatsAvailable >= tickets.
   * 3. If update returns null, inspect event to throw NotFoundError (404) or BadRequestError (past event / insufficient seats).
   * 4. Create Booking with totalPrice = event.ticketPrice * tickets and status = 'confirmed'.
   */
  async bookTickets(_userId: string, _eventId: string, _tickets: number): Promise<IBooking> {
    throw new AppError('Not implemented: bookTickets', 501);
  }

  /**
   * View all bookings for the logged-in user (populated with event details).
   * TODO (Phase 3B): Query Booking by userId, populate eventId, sort newest first.
   */
  async getUserBookings(_userId: string): Promise<IBooking[]> {
    throw new AppError('Not implemented: getUserBookings', 501);
  }

  /**
   * Cancel a booking (only by the user who made it, before the event starts, and only once).
   * TODO (Phase 3B):
   * 1. Find booking; throw NotFoundError if missing.
   * 2. Verify booking.userId matches userId (ForbiddenError otherwise).
   * 3. Verify event.dateTime > now (BadRequestError if event already started).
   * 4. Atomically update status from 'confirmed' to 'cancelled' (BadRequestError if already cancelled).
   * 5. Return booking.tickets to Event.seatsAvailable.
   */
  async cancelBooking(_userId: string, _bookingId: string): Promise<IBooking> {
    throw new AppError('Not implemented: cancelBooking', 501);
  }
}

export const bookingService = new BookingService();
