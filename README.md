# Amanet — Social Listening

A workspace for finding public conversations on Bluesky and preparing
thoughtful replies with Google Gemini.

Users can review, edit and copy each reply. The application does not
publish or send messages.

## Features

- Search public posts using keywords and hashtags.
- View authors, profile pictures and original posts.
- Load more results without repeating posts.
- Generate a suggested reply for a selected post.
- Edit and copy the reply before using it.

## Stack

- Frontend: Vue 3, TypeScript, Tailwind CSS and Vite
- Backend: NestJS and TypeScript
- Database: MySQL with Prisma
- Integrations: Bluesky API and Google Gemini
- Tests: Vitest and Vue Testing Library

## Requirements

- Node.js 22
- npm
- A running MySQL server
- A Bluesky account with an app password
- A Google Gemini API key

## Local setup

### Environment variables

Copy the example environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Configure these backend variables:

- `DATABASE_URL`: MySQL connection string.
- `BSKY_IDENTIFIER`: Bluesky account handle.
- `BSKY_APP_PASSWORD`: Bluesky app password.
- `GEMINI_API_KEY`: Google Gemini API key.
- `GEMINI_MODEL`: the Gemini model to use.
- `FRONTEND_URL`: allowed frontend origin, locally `http://localhost:5173`.

For local development, leave the frontend's `VITE_API_BASE_URL` empty
to use the Vite proxy.

Keep API keys and passwords in the backend environment file.

### Backend

Create the MySQL database specified in `DATABASE_URL`, then run:

```bash
cd backend
npm ci
npx prisma generate
npx prisma migrate deploy
npm run dev
```

The backend runs at `http://localhost:3000`.

Check the API and database connection at:

```text
http://localhost:3000/api/health
```

### Frontend

Open another terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`.

## Tests

Run the frontend tests:

```bash
cd frontend
npx vitest run
```

Run the backend tests:

```bash
cd backend
npx vitest run
```

## Production builds

Run `npm run build` inside each project.

The frontend build is generated in `frontend/dist`.

Start the compiled backend with `npm start` inside `backend`.

Set `VITE_API_BASE_URL` to the backend origin before building the
frontend. Set `FRONTEND_URL` to the deployed frontend origin.

## Current limitations

- Bluesky is the only supported source.
- Search results depend on Bluesky's availability and pagination.
- Replies require human review and may contain mistakes.
- MySQL is currently used by the database health check.
