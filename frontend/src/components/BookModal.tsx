import { FormEvent, useState } from 'react';
import { bookingsApi } from '../api/client';
import { EventItem } from '../types';

interface BookModalProps {
  event: EventItem;
  onClose: () => void;
  onBooked: (eventName: string, tickets: number) => void;
}

export function BookModal({ event, onClose, onBooked }: BookModalProps) {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const totalPrice = (tickets * event.ticketPrice).toFixed(2);
  const quickCounts = [1, 2, 3, 4, 5].filter((n) => n <= event.seatsAvailable);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await bookingsApi.book(event._id, tickets);
      onBooked(event.name, tickets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl">
        <div className="flex items-start justify-between bg-[#333545] px-6 py-4 text-white">
          <div>
            <h2 className="text-base font-bold">How many seats?</h2>
            <p className="mt-0.5 text-xs text-slate-300">{event.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-slate-300 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="p-6">
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            <div className="font-medium text-slate-800">{event.venue}</div>
            <div className="mt-0.5">{new Date(event.dateTime).toLocaleString()}</div>
            <div className="mt-1">
              <span className="font-semibold text-slate-900">${event.ticketPrice}</span> per ticket
              · {event.seatsAvailable} seats available
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {quickCounts.length > 0 && (
              <div>
                <span className="block text-xs font-medium text-slate-500">Quick select</span>
                <div className="mt-2 flex gap-2">
                  {quickCounts.map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setTickets(count)}
                      className={`h-9 w-9 rounded-full text-sm font-semibold transition-colors ${
                        tickets === count
                          ? 'bg-[#F84464] text-white'
                          : 'border border-slate-200 text-slate-700 hover:border-[#F84464] hover:text-[#F84464]'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label htmlFor="ticket-count" className="block text-xs font-medium text-slate-600">
                Or enter ticket count
              </label>
              <input
                id="ticket-count"
                type="number"
                min={1}
                max={event.seatsAvailable}
                step={1}
                required
                value={tickets}
                onChange={(e) => setTickets(Math.max(1, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#F84464] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-sm text-slate-600">Total Payable</span>
              <span className="text-xl font-bold text-slate-900">${totalPrice}</span>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-[#F84464] px-5 py-2 text-sm font-semibold text-white hover:bg-[#e03554] disabled:opacity-60"
              >
                {submitting ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
