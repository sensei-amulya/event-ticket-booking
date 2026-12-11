import { EventItem } from '../types';

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
}

export function EventCard({ event, onBook }: EventCardProps) {
  const isPast = new Date(event.dateTime) <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;
  const disabled = isPast || isSoldOut;

  let buttonLabel = 'Book';
  if (isPast) buttonLabel = 'Started';
  else if (isSoldOut) buttonLabel = 'Sold out';

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-2">
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium capitalize text-indigo-700">
            {event.category}
          </span>
          <span className="font-mono text-xs text-slate-400">{event.eventCode}</span>
        </div>

        <h2 className="mt-3 text-lg font-semibold text-slate-900">{event.name}</h2>
        <p className="mt-1 text-sm text-slate-500">{event.venue}</p>
        <p className="mt-1 text-xs text-slate-500">
          {new Date(event.dateTime).toLocaleString()}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div>
          <div className="text-lg font-semibold text-slate-900">${event.ticketPrice}</div>
          <div className="text-xs text-slate-500">
            {isSoldOut ? 'No seats left' : `${event.seatsAvailable} seats left`}
          </div>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onBook(event)}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
        >
          {buttonLabel}
        </button>
      </div>
    </div>
  );
}
