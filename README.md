# Event Management System

Full-stack event management app with React, Fastify, and PostgreSQL.

## Tech Stack

| Layer    | Technologies                                      |
|----------|---------------------------------------------------|
| Frontend | React, React Router, Axios, Tailwind CSS, Vite   |
| Backend  | Fastify, REST APIs, JWT authentication           |
| Database | PostgreSQL                                        |

## Project Structure

```
Event-Management-System/
├── frontend/          # React SPA
├── backend/           # Fastify REST API
└── README.md
```

## Prerequisites

- Node.js 18+
- PostgreSQL 14+

## Setup

### 1. Database

Create a PostgreSQL database:

```sql
CREATE DATABASE event_management;
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env   # Edit DATABASE_URL and JWT_SECRET
npm run db:init        # Create tables
npm run dev            # Starts on http://localhost:3001
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev            # Starts on http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## API Endpoints

| Method | Endpoint                    | Auth | Description              |
|--------|-----------------------------|------|--------------------------|
| POST   | `/api/auth/register`        | No   | Register a new user      |
| POST   | `/api/auth/login`           | No   | Login and get JWT        |
| GET    | `/api/auth/me`              | Yes  | Get current user         |
| GET    | `/api/events`               | No   | List all events          |
| GET    | `/api/events/:id`           | No   | Get event details        |
| POST   | `/api/events`               | Yes  | Create an event          |
| PUT    | `/api/events/:id`           | Yes  | Update own event         |
| DELETE | `/api/events/:id`           | Yes  | Delete own event         |
| POST   | `/api/events/:id/register`  | Yes  | Register for an event    |
| DELETE | `/api/events/:id/register`    | Yes  | Cancel registration      |

Send the JWT in the `Authorization: Bearer <token>` header for protected routes.

## Features

- User registration and login with JWT
- Browse upcoming events
- Create, view, and delete events (owners only)
- Register for events with capacity limits
