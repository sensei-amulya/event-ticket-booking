import { EventItem } from '../types';

interface EventCardProps {
  event: EventItem;
  onBook: (event: EventItem) => void;
}

const categoryThemes: Record<string, { gradient: string; label: string }> = {
  concert: {
    gradient: 'from-[#333545] via-[#4a2545] to-[#F84464]',
    label: 'Live Concert',
  },
  conference: {
    gradient: 'from-[#1e293b] via-[#334155] to-[#0f172a]',
    label: 'Conference',
  },
  sports: {
    gradient: 'from-[#064e3b] via-[#065f46] to-[#0f172a]',
    label: 'Sports',
  },
  theatre: {
    gradient: 'from-[#4c1d95] via-[#5b21b6] to-[#1e1b4b]',
    label: 'Theatre & Arts',
  },
};

export function EventCard({ event, onBook }: EventCardProps) {
  const isPast = new Date(event.dateTime) <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;
  const isSellingFast = !isPast && !isSoldOut && event.seatsAvailable <= 15;
  const disabled = isPast || isSoldOut;

  let buttonLabel = 'Book';
  if (isPast) buttonLabel = 'Started';
  else if (isSoldOut) buttonLabel = 'Sold out';

  const theme = categoryThemes[event.category.toLowerCase()] || {
    gradient: 'from-[#333545] to-[#1e293b]',
    label: event.category,
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white/95 shadow-sm backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
      {/* Poster-style header */}
      <div className={`relative flex h-44 flex-col justify-between bg-gradient-to-br ${theme.gradient} p-4 text-white`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="rounded bg-white/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider backdrop-blur-sm">
              {event.category}
            </span>
            {isSellingFast && (
              <span className="rounded bg-amber-400/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-900">
                Fast Filling
              </span>
            )}
          </div>
          <span className="font-mono text-[11px] text-white/75">{event.eventCode}</span>
        </div>

        <div>
          <div className="text-xs font-medium text-white/75">{theme.label}</div>
          <h2 className="mt-0.5 line-clamp-2 text-lg font-bold leading-snug text-white">
            {event.name}
          </h2>
        </div>

        {/* Bottom dark info bar */}
        <div className="-mx-4 -mb-4 flex items-center justify-between bg-black/55 px-4 py-2 text-xs text-white/90">
          <span>{new Date(event.dateTime).toLocaleDateString()}</span>
          <span className={isSoldOut ? 'font-semibold text-rose-300' : 'text-emerald-300'}>
            {isSoldOut ? 'No seats left' : `${event.seatsAvailable} seats left`}
          </span>
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-sm font-medium text-slate-800">
            <svg className="h-4 w-4 shrink-0 text-[#F84464]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <svg className="h-3.5 w-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>
              {new Date(event.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <div>
            <span className="text-[11px] uppercase tracking-wide text-slate-400">Ticket</span>
            <div className="text-lg font-bold text-slate-900">${event.ticketPrice}</div>
          </div>

          <button
            type="button"
            disabled={disabled}
            onClick={() => onBook(event)}
            className="rounded-lg bg-[#F84464] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#e03554] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
          >
            {buttonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
