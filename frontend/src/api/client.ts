import {
  AuthResponse,
  BookingItem,
  EventFormInput,
  EventItem,
  SearchEventsParams,
  UserRole,
} from '../types';

const TOKEN_KEY = 'eventbox_token';
const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/+$/, '')}/api`
  : '/api';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }

  return data as T;
}

export const authApi = {
  register: (payload: { name: string; email: string; password: string; role?: UserRole }) =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const eventsApi = {
  listUpcoming: () => request<EventItem[]>('/events'),

  search: (params: SearchEventsParams) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        query.set(key, String(value));
      }
    });
    const qs = query.toString();
    return request<EventItem[]>(`/events/search${qs ? `?${qs}` : ''}`);
  },

  create: (payload: EventFormInput) =>
    request<EventItem>('/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: Partial<EventFormInput>) =>
    request<EventItem>(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  remove: (id: string) =>
    request<void>(`/events/${id}`, {
      method: 'DELETE',
    }),

  addSeats: (id: string, seats: number) =>
    request<EventItem>(`/events/${id}/add-seats`, {
      method: 'POST',
      body: JSON.stringify({ seats }),
    }),

  seed: () =>
    request<{ insertedCount: number; skippedCount: number }>('/events/seed', {
      method: 'POST',
    }),
};

export const bookingsApi = {
  book: (eventId: string, tickets: number) =>
    request<BookingItem>(`/events/${eventId}/book`, {
      method: 'POST',
      body: JSON.stringify({ tickets }),
    }),

  myBookings: () => request<BookingItem[]>('/bookings/me'),

  cancel: (bookingId: string) =>
    request<BookingItem>(`/bookings/${bookingId}/cancel`, {
      method: 'POST',
    }),
};
