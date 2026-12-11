import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EventCard } from '../components/EventCard';
import { EventItem } from '../types';

const baseEvent: EventItem = {
  _id: 'evt-1',
  eventCode: 'CONF-2026',
  name: 'React Conf',
  venue: 'City Hall',
  category: 'conference',
  dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  ticketPrice: 99,
  seatsAvailable: 25,
};

describe('EventCard', () => {
  it('renders event details and enables Book button for upcoming event with seats', () => {
    const onBook = vi.fn();
    render(<EventCard event={baseEvent} onBook={onBook} />);

    expect(screen.getByText('React Conf')).toBeInTheDocument();
    expect(screen.getByText('City Hall')).toBeInTheDocument();
    expect(screen.getByText('$99')).toBeInTheDocument();
    expect(screen.getByText('25 seats left')).toBeInTheDocument();

    const button = screen.getByRole('button', { name: 'Book' });
    expect(button).toBeEnabled();

    fireEvent.click(button);
    expect(onBook).toHaveBeenCalledWith(baseEvent);
  });

  it('disables Book button when event is sold out', () => {
    render(<EventCard event={{ ...baseEvent, seatsAvailable: 0 }} onBook={vi.fn()} />);

    const button = screen.getByRole('button', { name: 'Sold out' });
    expect(button).toBeDisabled();
  });

  it('disables Book button when event has already started', () => {
    const pastDate = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    render(<EventCard event={{ ...baseEvent, dateTime: pastDate }} onBook={vi.fn()} />);

    const button = screen.getByRole('button', { name: 'Started' });
    expect(button).toBeDisabled();
  });
});
