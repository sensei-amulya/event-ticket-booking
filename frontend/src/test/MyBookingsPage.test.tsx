import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { bookingsApi } from '../api/client';
import { MyBookingsPage } from '../pages/MyBookingsPage';
import { BookingItem } from '../types';

vi.mock('../api/client', () => ({
  bookingsApi: {
    myBookings: vi.fn(),
    cancel: vi.fn(),
  },
}));

const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
const pastDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();

const sampleBookings: BookingItem[] = [
  {
    _id: 'b-1',
    userId: 'u-1',
    eventId: {
      _id: 'e-1',
      eventCode: 'JAZZ-1',
      name: 'Jazz Night',
      venue: 'Blue Club',
      category: 'concert',
      dateTime: futureDate,
      ticketPrice: 50,
      seatsAvailable: 10,
    },
    tickets: 2,
    totalPrice: 100,
    bookedAt: new Date().toISOString(),
    status: 'confirmed',
  },
  {
    _id: 'b-2',
    userId: 'u-1',
    eventId: {
      _id: 'e-2',
      eventCode: 'OLD-1',
      name: 'Past Summit',
      venue: 'Expo Center',
      category: 'conference',
      dateTime: pastDate,
      ticketPrice: 40,
      seatsAvailable: 5,
    },
    tickets: 1,
    totalPrice: 40,
    bookedAt: new Date().toISOString(),
    status: 'confirmed',
  },
  {
    _id: 'b-3',
    userId: 'u-1',
    eventId: {
      _id: 'e-3',
      eventCode: 'CANC-1',
      name: 'Cancelled Show',
      venue: 'Arena',
      category: 'theatre',
      dateTime: futureDate,
      ticketPrice: 30,
      seatsAvailable: 20,
    },
    tickets: 1,
    totalPrice: 30,
    bookedAt: new Date().toISOString(),
    status: 'cancelled',
  },
];

describe('MyBookingsPage', () => {
  it('shows Cancel button only for confirmed upcoming bookings and cancels on click', async () => {
    vi.mocked(bookingsApi.myBookings).mockResolvedValue(sampleBookings);
    vi.mocked(bookingsApi.cancel).mockResolvedValue({ ...sampleBookings[0], status: 'cancelled' });

    render(<MyBookingsPage />);

    await waitFor(() => {
      expect(screen.getByText('Jazz Night')).toBeInTheDocument();
    });

    expect(screen.getByText('Past Summit')).toBeInTheDocument();
    expect(screen.getByText('Cancelled Show')).toBeInTheDocument();

    // Only one Cancel button (for Jazz Night)
    const cancelButtons = screen.getAllByRole('button', { name: 'Cancel' });
    expect(cancelButtons).toHaveLength(1);

    fireEvent.click(cancelButtons[0]);

    await waitFor(() => {
      expect(bookingsApi.cancel).toHaveBeenCalledWith('b-1');
    });
  });
});
