import { FormEvent, useEffect, useState } from 'react';
import { eventsApi } from '../api/client';
import { EventFormInput, EventItem } from '../types';

const emptyForm: EventFormInput = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'concert',
  dateTime: '',
  ticketPrice: 0,
  seatsAvailable: 50,
};

function toLocalDateTimeInput(iso: string): string {
  const date = new Date(iso);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [form, setForm] = useState<EventFormInput>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [seatInputs, setSeatInputs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadEvents = async () => {
    try {
      setLoading(true);
      const data = await eventsApi.search({});
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      const payload: EventFormInput = {
        ...form,
        dateTime: new Date(form.dateTime).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        seatsAvailable: Number(form.seatsAvailable),
      };

      if (editingId) {
        await eventsApi.update(editingId, payload);
        setMessage('Event updated.');
      } else {
        await eventsApi.create(payload);
        setMessage('Event created.');
      }

      resetForm();
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save event');
    }
  };

  const handleEdit = (event: EventItem) => {
    setEditingId(event._id);
    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: toLocalDateTimeInput(event.dateTime),
      ticketPrice: event.ticketPrice,
      seatsAvailable: event.seatsAvailable,
    });
    setError('');
    setMessage('');
  };

  const handleDelete = async (id: string) => {
    setError('');
    setMessage('');
    try {
      await eventsApi.remove(id);
      setMessage('Event deleted.');
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete event');
    }
  };

  const handleAddSeats = async (id: string) => {
    const seats = Number(seatInputs[id] || 0);
    setError('');
    setMessage('');
    try {
      await eventsApi.addSeats(id, seats);
      setSeatInputs((prev) => ({ ...prev, [id]: '' }));
      setMessage(`Added ${seats} seats.`);
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add seats');
    }
  };

  const handleSeedDemo = async () => {
    setError('');
    setMessage('');
    try {
      const res = await eventsApi.seed();
      setMessage(
        `Loaded ${res.insertedCount} demo event${res.insertedCount === 1 ? '' : 's'} (${res.skippedCount} already existed).`
      );
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load demo events');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Admin — Manage Events</h1>
          <p className="mt-1 text-sm text-slate-500">Create, edit, delete events, or add seats.</p>
        </div>
        <button
          type="button"
          onClick={handleSeedDemo}
          className="self-start rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:border-[#F84464] hover:text-[#F84464] sm:self-auto"
        >
          Load Demo Events
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
          {message}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 className="text-base font-semibold text-slate-900">
          {editingId ? 'Edit Event' : 'Create New Event'}
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-slate-600">Event Code</label>
            <input
              type="text"
              required
              value={form.eventCode}
              onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="CONF-2026"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600">Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="Node Summit"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600">Venue</label>
            <input
              type="text"
              required
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="Grand Hall"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600">Date & Time</label>
            <input
              type="datetime-local"
              required
              value={form.dateTime}
              onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600">Price ($)</label>
              <input
                type="number"
                min={0}
                step="0.01"
                required
                value={form.ticketPrice}
                onChange={(e) => setForm({ ...form, ticketPrice: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600">Seats</label>
              <input
                type="number"
                min={0}
                required
                value={form.seatsAvailable}
                onChange={(e) => setForm({ ...form, seatsAvailable: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button
            type="submit"
            className="rounded-lg bg-[#F84464] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e03554]"
          >
            {editingId ? 'Save Changes' : 'Create Event'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="p-6 text-sm text-slate-500">Loading events...</p>
        ) : events.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No events yet. Create one above.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3">Add Seats</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((ev) => (
                <tr key={ev._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{ev.eventCode}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{ev.name}</div>
                    <div className="text-xs text-slate-500">
                      {ev.venue} · {ev.category}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {new Date(ev.dateTime).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-slate-700">${ev.ticketPrice}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{ev.seatsAvailable}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        placeholder="+10"
                        value={seatInputs[ev._id] || ''}
                        onChange={(e) =>
                          setSeatInputs((prev) => ({ ...prev, [ev._id]: e.target.value }))
                        }
                        className="w-16 rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddSeats(ev._id)}
                        className="rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        Add
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(ev)}
                        className="text-xs font-medium text-[#F84464] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(ev._id)}
                        className="text-xs font-medium text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
