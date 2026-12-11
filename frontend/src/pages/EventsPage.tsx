import { FormEvent, useEffect, useState } from 'react';
import { eventsApi } from '../api/client';
import { BookModal } from '../components/BookModal';
import { EventCard } from '../components/EventCard';
import { EventItem, SearchEventsParams } from '../types';

const emptyFilters: SearchEventsParams = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

const categoryChips = [
  { value: '', label: 'All Events' },
  { value: 'concert', label: 'Concerts' },
  { value: 'conference', label: 'Conferences' },
  { value: 'sports', label: 'Sports' },
  { value: 'theatre', label: 'Theatre' },
];

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<SearchEventsParams>(emptyFilters);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadUpcoming = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await eventsApi.listUpcoming();
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUpcoming();
  }, []);

  const runSearch = async (nextFilters: SearchEventsParams) => {
    setNotice('');
    try {
      setLoading(true);
      setError('');
      const data = await eventsApi.search(nextFilters);
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    await runSearch(filters);
  };

  const handleCategoryChip = async (category: string) => {
    const nextFilters = { ...filters, category };
    setFilters(nextFilters);
    if (!category && !filters.name && !filters.venue && !filters.startDate && !filters.endDate && !filters.minPrice && !filters.maxPrice) {
      await loadUpcoming();
    } else {
      await runSearch(nextFilters);
    }
  };

  const handleReset = async () => {
    setFilters(emptyFilters);
    setNotice('');
    await loadUpcoming();
  };

  const handleBooked = async (eventName: string, tickets: number) => {
    setSelectedEvent(null);
    setNotice(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''} for ${eventName}.`);
    await loadUpcoming();
  };

  return (
    <div className="space-y-6">
      {/* Featured BookMyShow-style hero strip */}
      <div className="rounded-xl bg-gradient-to-r from-[#2b2d3c] via-[#3b2638] to-[#F84464] p-6 text-white shadow-sm">
        <div className="max-w-2xl">
          <span className="rounded bg-white/15 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider">
            Recommended Experiences
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Discover Live Events Near You
          </h1>
          <p className="mt-1 text-sm text-white/80">
            Book instant seats for concerts, tech conferences, sports, and theatre shows.
          </p>
        </div>
      </div>

      {/* Category pill strip */}
      <div className="flex flex-wrap items-center gap-2">
        {categoryChips.map((chip) => {
          const active = (filters.category || '') === chip.value;
          return (
            <button
              key={chip.label}
              type="button"
              onClick={() => handleCategoryChip(chip.value)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#F84464] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-[#F84464] hover:text-[#F84464]'
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Search & Filter bar */}
      <form
        onSubmit={handleSearch}
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            placeholder="Search by event name"
            value={filters.name || ''}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#F84464] focus:outline-none"
          />

          <input
            type="text"
            placeholder="Venue"
            value={filters.venue || ''}
            onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#F84464] focus:outline-none"
          />

          <select
            value={filters.category || ''}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#F84464] focus:outline-none"
          >
            <option value="">All categories</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              placeholder="Min $"
              value={filters.minPrice || ''}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#F84464] focus:outline-none"
            />
            <input
              type="number"
              min={0}
              placeholder="Max $"
              value={filters.maxPrice || ''}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#F84464] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 sm:col-span-2">
            <input
              type="date"
              aria-label="Start date"
              value={filters.startDate || ''}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#F84464] focus:outline-none"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="date"
              aria-label="End date"
              value={filters.endDate || ''}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#F84464] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 sm:col-span-2 lg:justify-end">
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Reset
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#F84464] px-5 py-2 text-sm font-semibold text-white hover:bg-[#e03554]"
            >
              Search
            </button>
          </div>
        </div>
      </form>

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
        <p className="text-sm text-slate-500">Loading events...</p>
      ) : events.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No events match your criteria.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {events.map((ev) => (
            <EventCard key={ev._id} event={ev} onBook={setSelectedEvent} />
          ))}
        </div>
      )}

      {selectedEvent && (
        <BookModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onBooked={handleBooked}
        />
      )}
    </div>
  );
}
