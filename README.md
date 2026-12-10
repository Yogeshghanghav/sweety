# Sweety - Blood Glucose Tracker

A small web app where a diabetes patient records up to 4 blood glucose readings a day
(Morning fasting, After breakfast, After lunch, After dinner) and views daily and monthly reports.

**Stack:** Node.js + Express API, PostgreSQL, React (Vite).

## Features

- Sign up and log in (passwords hashed with bcrypt, JWT for sessions)
- Each user only sees their own readings
- Add, view, edit and delete readings
- Validation with clear messages in the UI (required, 40-600 whole number, one reading per slot per day, max 4 per day, no future dates)
- Reports: Daily, Month-to-date and Monthly (previous month) with highest, lowest, average (1 decimal) and count, plus a friendly empty state

## Project structure

```
sweety/
  server/   Express API (src/routes, src/middleware, src/validators, db/schema.sql, tests/)
  client/   React app (src/pages, src/components, src/context)
```

## Installation

You need Node.js (18 or newer) and PostgreSQL.

```bash
# 1. install dependencies
cd server && npm install
cd ../client && npm install
```

## Database setup

```bash
# create an empty database (or create it in pgAdmin)
psql -U postgres -c "CREATE DATABASE sweety;"

# create the environment file and fill in your own values
cd server
cp .env.example .env        # on Windows PowerShell: copy .env.example .env
```

Edit `server/.env` and set `DATABASE_URL` (user, password, port) and a long random `JWT_SECRET`. Then:

```bash
npm run migrate    # creates the tables
npm run seed       # creates a demo user with sample readings
```

Demo login: `demo@sweety.com` / `demo1234`

## Running

```bash
# terminal 1 - API on http://localhost:5000
cd server
npm run dev

# terminal 2 - React app on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173. The React dev server forwards `/api` calls to the API (see `client/vite.config.js`).

## Tests

```bash
cd server
npm test
```

The tests cover the reading validation rules and the date-range logic used by the reports.

## API overview

All routes except register and login need the header `Authorization: Bearer <token>`.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | /api/auth/register | Create an account |
| POST | /api/auth/login | Log in, returns a token |
| GET | /api/readings?date=YYYY-MM-DD | List readings (date optional) |
| POST | /api/readings | Add a reading `{ date, slot, value }` |
| PUT | /api/readings/:id | Edit a reading |
| DELETE | /api/readings/:id | Delete a reading |
| GET | /api/reports/daily?date= | Daily report with the day's readings |
| GET | /api/reports/month-to-date?date= | 1st of the month up to the date |
| GET | /api/reports/monthly?date= | The whole previous month |

Slot values: `morning`, `after_breakfast`, `after_lunch`, `after_dinner`.

## Notes

**Assumptions**

- "Future date" is checked against the server's local date.
- The Monthly report is the whole month before the selected date's month (selected 15 Oct 2026 gives 1 Sep - 30 Sep 2026).
- The "max 4 readings per day" rule is checked explicitly, but with only 4 slots and one reading per slot it can never be reached on its own. It is kept as a safety check.
- One reading per slot per day is enforced twice: in the API (clear message) and by a unique constraint in the database (protects against two requests at the same time).
- Login returns the same message for a wrong email and a wrong password, so it does not reveal which emails exist.
- The JWT is stored in localStorage to keep things simple.

**What I would improve with more time**

- API integration tests (supertest with a test database) and React Testing Library tests for the reading form
- Pagination on GET /readings and a line chart of the month's readings
- docker-compose for PostgreSQL and the app
- Store the token in an httpOnly cookie, add rate limiting on login
- Highlight readings that are too high or too low
