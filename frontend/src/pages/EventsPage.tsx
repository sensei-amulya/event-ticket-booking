import { FormEvent, useEffect, useMemo, useState } from 'react';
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

type SortOption = 'date-asc' | 'price-asc' | 'price-desc' | 'seats-desc';

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<SearchEventsParams>(emptyFilters);
  const [sortBy, setSortBy] = useState<SortOption>('date-asc');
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
    if (
      !category &&
      !filters.name &&
      !filters.venue &&
      !filters.startDate &&
      !filters.endDate &&
      !filters.minPrice &&
      !filters.maxPrice
    ) {
      await loadUpcoming();
    } else {
      await runSearch(nextFilters);
    }
  };

  const handleReset = async () => {
    setFilters(emptyFilters);
    setSortBy('date-asc');
    setNotice('');
    await loadUpcoming();
  };

  const handleBooked = async (eventName: string, tickets: number) => {
    setSelectedEvent(null);
    setNotice(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''} for ${eventName}.`);
    await loadUpcoming();
  };

  const sortedEvents = useMemo(() => {
    const copy = [...events];
    switch (sortBy) {
      case 'price-asc':
        return copy.sort((a, b) => a.ticketPrice - b.ticketPrice);
      case 'price-desc':
        return copy.sort((a, b) => b.ticketPrice - a.ticketPrice);
      case 'seats-desc':
        return copy.sort((a, b) => b.seatsAvailable - a.seatsAvailable);
      default:
        return copy.sort(
          (a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()
        );
    }
  }, [events, sortBy]);

  const totalSeats = useMemo(
    () => events.reduce((sum, ev) => sum + ev.seatsAvailable, 0),
    [events]
  );

  const lowestPrice = useMemo(() => {
    if (events.length === 0) return null;
    return Math.min(...events.map((ev) => ev.ticketPrice));
  }, [events]);

  return (
    <div className="space-y-6">
      {/* Featured BookMyShow-style hero banner with decorative orbs & live stats */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#232533] via-[#3d2438] to-[#F84464] p-6 text-white shadow-md sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 left-1/2 h-40 w-40 rounded-full bg-rose-300/20 blur-2xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Live Experiences
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Discover &amp; Book Upcoming Events
            </h1>
            <p className="mt-1.5 text-sm text-white/80">
              Instant seat confirmation for concerts, tech conferences, sports, and theatre shows.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="rounded-xl bg-black/25 px-4 py-2.5 backdrop-blur-sm">
              <div className="text-[11px] uppercase tracking-wider text-white/70">Shows</div>
              <div className="mt-0.5 text-lg font-bold">{events.length}</div>
            </div>
            <div className="rounded-xl bg-black/25 px-4 py-2.5 backdrop-blur-sm">
              <div className="text-[11px] uppercase tracking-wider text-white/70">Seats Open</div>
              <div className="mt-0.5 text-lg font-bold">{totalSeats}</div>
            </div>
            <div className="rounded-xl bg-black/25 px-4 py-2.5 backdrop-blur-sm">
              <div className="text-[11px] uppercase tracking-wider text-white/70">From</div>
              <div className="mt-0.5 text-lg font-bold">
                {lowestPrice !== null ? `$${lowestPrice}` : '—'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category pill strip + sort dropdown */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {categoryChips.map((chip) => {
            const active = (filters.category || '') === chip.value;
            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => handleCategoryChip(chip.value)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#F84464] text-white shadow-sm'
                    : 'border border-slate-200 bg-white/90 text-slate-700 hover:border-[#F84464] hover:text-[#F84464]'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-events" className="text-xs font-medium text-slate-500">
            Sort by
          </label>
          <select
            id="sort-events"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[#F84464] focus:outline-none"
          >
            <option value="date-asc">Soonest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="seats-desc">Most Seats Available</option>
          </select>
        </div>
      </div>

      {/* Search & Filter bar */}
      <form
        onSubmit={handleSearch}
        className="rounded-xl border border-slate-200/90 bg-white/90 p-4 shadow-sm backdrop-blur-sm"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            placeholder="Search by event name"
            value={filters.name || ''}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#F84464] focus:outline-none"
          />

          <input
            type="text"
            placeholder="Venue"
            value={filters.venue || ''}
            onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#F84464] focus:outline-none"
          />

          <select
            value={filters.category || ''}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#F84464] focus:outline-none"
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
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#F84464] focus:outline-none"
            />
            <input
              type="number"
              min={0}
              placeholder="Max $"
              value={filters.maxPrice || ''}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#F84464] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 sm:col-span-2">
            <input
              type="date"
              aria-label="Start date"
              value={filters.startDate || ''}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#F84464] focus:outline-none"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="date"
              aria-label="End date"
              value={filters.endDate || ''}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#F84464] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 sm:col-span-2 lg:justify-end">
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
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
      ) : sortedEvents.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white/95 p-10 text-center">
          <p className="text-sm font-medium text-slate-700">No events match your criteria.</p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-3 rounded-lg border border-slate-200 px-4 py-1.5 text-xs font-semibold text-[#F84464] hover:bg-rose-50"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sortedEvents.map((ev) => (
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
