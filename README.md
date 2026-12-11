# Event Ticket Booking System

A full-stack Event Ticket Booking System built with **Node.js, TypeScript, Express, MongoDB**, and **React + Tailwind CSS**, following **Test-Driven Development (TDD)** and **SOLID** principles.

## Features

- **Authentication & Role-Based Access:** User registration and login with `bcryptjs` password hashing and JWT authentication (`user` and `admin` roles).
- **Upcoming Events & Search:** Lists only upcoming events (`dateTime > now`) sorted chronologically, with multi-criteria search by name, venue, category, date range, and price range.
- **Atomic Ticket Booking & Cancellation:** Uses conditional atomic MongoDB updates (`findOneAndUpdate`) to prevent overbooking, lock `totalPrice` at booking time, block past-event bookings/cancellations, and prevent double-cancellation seat restoration.
- **Admin Dashboard:** Admins can create, edit, and delete events (enforcing unique `eventCode`), and atomically add seats to existing events.

## Tech Stack

- **Backend:** Node.js, TypeScript, Express, Mongoose (MongoDB), JWT (`jsonwebtoken`), `bcryptjs`, Zod, Jest + Supertest
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, Vitest + React Testing Library

## Project Structure

```text
event-ticket-booking/
├── backend/                 # Express + TypeScript REST API & Jest/Supertest suite
├── frontend/                # React + Vite + Tailwind CSS UI & Vitest suite
├── docs/screenshots/        # UI screenshots
├── prompts/                 # Raw AI session transcripts (session-1.jsonl)
└── README.md
```

## API Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check (`{ status: "ok" }`) |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/events` | Authenticated | List upcoming events sorted by `dateTime` |
| `GET` | `/api/events/search` | Authenticated | Filter events by name, venue, category, dates, price |
| `POST` | `/api/events` | Admin | Create a new event (unique `eventCode`) |
| `PUT` | `/api/events/:id` | Admin | Update an existing event |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/add-seats` | Admin | Atomically increment `seatsAvailable` |
| `POST` | `/api/events/:id/book` | Authenticated | Book tickets for an upcoming event |
| `GET` | `/api/bookings/me` | Authenticated | List the current user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Owner | Cancel a confirmed booking before event start |

## Setup & Running Locally

### Prerequisites

- **Node.js** `>= 20`
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

### 1. Start MongoDB

Ensure a local `mongod` instance is listening on port `27017` (for example on macOS via Homebrew: `brew services start mongodb-community`).

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

The backend API runs on `http://localhost:5000`.

#### Backend Environment Variables (`backend/.env`)

| Variable | Default (`.env.example`) | Description |
| :--- | :--- | :--- |
| `PORT` | `5000` | Port for the Express server |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/event_booking` | MongoDB connection string for development |
| `MONGODB_TEST_URI` | `mongodb://127.0.0.1:27017/event_booking_test` | MongoDB connection string used when `NODE_ENV=test` |
| `JWT_SECRET` | `change-this-secret-in-production` | Secret key used to sign JWTs |
| `JWT_EXPIRES_IN` | `1d` | JWT expiration duration |

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000` (configured in `frontend/vite.config.ts`).

### 4. Running Tests & Builds

```bash
# Backend integration tests + coverage
cd backend
npm test -- --coverage

# Backend TypeScript build
npm run build

# Frontend component tests
cd ../frontend
npm test

# Frontend TypeScript & Vite production build
npm run build
```

## Screenshots

Screenshots are stored in [`docs/screenshots/`](docs/screenshots/) (ready for capture from `http://localhost:5173`):

- **Login Page:** `docs/screenshots/login.png`
- **Upcoming Events Dashboard:** `docs/screenshots/events-dashboard.png`
- **Booking Modal:** `docs/screenshots/booking-modal.png`
- **My Bookings Page:** `docs/screenshots/my-bookings.png`
- **Admin Panel:** `docs/screenshots/admin-panel.png`

## Test & Coverage Report

### Backend (`cd backend && npm test -- --coverage`)

- **Test Suites:** `3 passed, 3 total` (`auth.test.ts`, `events.test.ts`, `bookings.test.ts`)
- **Tests:** `24 passed, 24 total`

```text
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   89.71 |    67.03 |   94.73 |      90 |                   
 src               |   93.75 |      100 |       0 |   93.75 |                   
  app.ts           |   93.75 |      100 |       0 |   93.75 | 14                
 src/config        |   91.66 |    47.05 |     100 |   91.66 |                   
  db.ts            |   88.88 |    66.66 |     100 |   88.88 | 7                 
  env.ts           |     100 |    42.85 |     100 |     100 | 6-13              
 src/controllers   |   95.94 |      100 |     100 |   95.94 |                   
  ...Controller.ts |     100 |      100 |     100 |     100 |                   
  ...Controller.ts |   94.73 |      100 |     100 |   94.73 | 28                
  ...Controller.ts |   94.87 |      100 |     100 |   94.87 | 36,54             
 src/middleware    |   59.09 |    35.71 |      75 |   60.46 |                   
  auth.ts          |   86.36 |       80 |     100 |   86.36 | 35,42-43          
  errorHandler.ts  |   31.81 |    11.11 |      50 |   33.33 | 18-40             
 src/models        |     100 |      100 |     100 |     100 |                   
  Booking.ts       |     100 |      100 |     100 |     100 |                   
  Event.ts         |     100 |      100 |     100 |     100 |                   
  User.ts          |     100 |      100 |     100 |     100 |                   
 src/routes        |     100 |      100 |     100 |     100 |                   
  authRoutes.ts    |     100 |      100 |     100 |     100 |                   
  bookingRoutes.ts |     100 |      100 |     100 |     100 |                   
  eventRoutes.ts   |     100 |      100 |     100 |     100 |                   
 src/services      |   91.86 |    80.95 |     100 |   91.86 |                   
  authService.ts   |      96 |       80 |     100 |      96 | 67                
  ...ingService.ts |   88.88 |    81.81 |     100 |   88.88 | 45-46,61,70       
  eventService.ts  |   91.93 |    80.76 |     100 |   91.93 | 76,82,93,99,148   
 src/utils         |     100 |        0 |     100 |     100 |                   
  errors.ts        |     100 |        0 |     100 |     100 | 5-32              
-------------------|---------|----------|---------|---------|-------------------
```

### Frontend (`cd frontend && npm test`)

- **Test Files:** `2 passed (2)` (`src/test/EventCard.test.tsx`, `src/test/MyBookingsPage.test.tsx`)
- **Tests:** `4 passed (4)`

## My AI Usage

### Tools Used
- **Antigravity / Gemini** (coding assistant integrated in the workspace)

### How AI Was Used (50/50 Split)
- **Phase 1 (AI-Led Infrastructure):** Scaffolded the monorepo structure, TypeScript/Express/Jest configuration, Mongoose models (`User`, `Event`, `Booking`), custom error hierarchy, and the JWT authentication module with integration tests.
- **Phases 2 & 3 (TDD Stubs + Review):** AI scaffolded thin routes, controllers, and `Not implemented` service stubs; core business logic and Red → Green → Refactor TDD cycles for event management, atomic ticket booking, and cancellation were implemented and verified against Supertest integration tests.
- **Phase 4 (AI-Led Frontend Foundation & Admin UI):** Scaffolded the Vite + React + Tailwind CSS app, typed fetch API client (`src/api/client.ts`), `AuthContext`, navigation, auth pages, and the `AdminPage` CRUD + Add Seats UI.
- **Phase 5 (User-Facing Booking UI & Component Tests):** Implemented `EventsPage`, `EventCard`, `BookModal`, and `MyBookingsPage` along with Vitest + React Testing Library tests for sold-out/past-event button states and booking cancellation visibility.
- **Phase 6 (Verification & Documentation):** Jointly ran full backend/frontend test suites and builds, exported the raw session transcript to `prompts/session-1.jsonl`, and finalized `README.md`.

### Reflection on Workflow Impact
Using a structured 50/50 split kept boilerplate setup fast while preserving strict ownership over the core domain invariants (atomic seat decrements, idempotent cancellations, and TDD test coverage). Having AI generate route/controller scaffolding and test harnesses upfront allowed more focus on edge cases—such as preventing double-cancellation seat inflation and disabling booking actions for past or sold-out events—while keeping every change verified by automated tests.

Raw AI session transcript: [`prompts/session-1.jsonl`](prompts/session-1.jsonl).
