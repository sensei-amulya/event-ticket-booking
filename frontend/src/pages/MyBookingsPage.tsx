import { useEffect, useMemo, useState } from 'react';
import { bookingsApi } from '../api/client';
import { BookingItem } from '../types';

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await bookingsApi.myBookings();
      setBookings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (bookingId: string) => {
    setError('');
    setNotice('');
    try {
      await bookingsApi.cancel(bookingId);
      setNotice('Booking cancelled and seats returned.');
      await loadBookings();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel booking');
    }
  };

  const canCancel = (booking: BookingItem): boolean => {
    if (booking.status !== 'confirmed' || !booking.eventId) {
      return false;
    }
    return new Date(booking.eventId.dateTime) > new Date();
  };

  const confirmedCount = useMemo(
    () => bookings.filter((b) => b.status === 'confirmed').length,
    [bookings]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-[#333545]">My Bookings</h1>
          <p className="mt-1 text-sm text-slate-500">Your digital passes and booking history.</p>
        </div>

        {bookings.length > 0 && (
          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-full bg-white px-3 py-1 font-medium text-slate-700 shadow-sm">
              Total: {bookings.length}
            </span>
            <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
              Confirmed: {confirmedCount}
            </span>
          </div>
        )}
      </div>

      {notice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading bookings...</p>
      ) : bookings.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white/95 p-8 text-center text-sm text-slate-500">
          You have not booked any tickets yet.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const event = booking.eventId;
            const isConfirmed = booking.status === 'confirmed';

            return (
              <div
                key={booking._id}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white/95 shadow-sm sm:flex-row"
              >
                {/* Left accent strip */}
                <div className={`h-1.5 sm:h-auto sm:w-2 ${isConfirmed ? 'bg-[#F84464]' : 'bg-slate-300'}`} />

                <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-base font-bold text-slate-900">
                        {event ? event.name : 'Event unavailable'}
                      </h2>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          isConfirmed
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    {event && (
                      <p className="text-sm text-slate-600">
                        {event.venue} · {new Date(event.dateTime).toLocaleString()}
                      </p>
                    )}

                    <p className="text-xs text-slate-500">
                      {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''} · Total: $
                      {booking.totalPrice} · Booked {new Date(booking.bookedAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 self-start sm:self-center">
                    {isConfirmed && (
                      <div className="hidden rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-1.5 text-center sm:block">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Pass
                        </div>
                        <div className="font-mono text-xs font-bold text-slate-700">
                          {event?.eventCode || 'PASS'}
                        </div>
                      </div>
                    )}

                    {canCancel(booking) && (
                      <button
                        type="button"
                        onClick={() => handleCancel(booking._id)}
                        className="rounded-lg border border-rose-200 px-4 py-1.5 text-sm font-semibold text-[#F84464] hover:bg-rose-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
