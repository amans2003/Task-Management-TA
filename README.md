# TaskFlow — Mini Task Management Application

A production-grade, role-based task manager built for a technical assessment.
It pairs a cleanly layered **Express + Sequelize** REST API with a **Next.js
(App Router) + TypeScript + Tailwind** frontend styled as a premium, light-theme
B2B SaaS dashboard.

> **Design intent:** Slate/Zinc neutrals, a single restrained indigo/slate
> accent, hairline borders, soft shadows, and calm micro-interactions —
> inspired by Stripe, Vercel, and Linear. No dark mode, no gradients.

---

## Table of Contents

1. [Feature Overview](#feature-overview)
2. [Tech Stack](#tech-stack)
3. [Architecture](#architecture)
4. [Folder Structure](#folder-structure)
5. [Getting Started](#getting-started)
6. [Environment Variables](#environment-variables)
7. [Database: Migrations & Seeds](#database-migrations--seeds)
8. [Seed Credentials](#seed-credentials)
9. [Running the Apps](#running-the-apps)
10. [API Documentation](#api-documentation)
11. [Roles & Permissions Matrix](#roles--permissions-matrix)

---

## Feature Overview

- **JWT authentication** — signup & login with `bcrypt` password hashing.
- **Role-Based Access Control (RBAC)** — two roles:
  - **Admin / Team Lead** — full CRUD over every task; can assign tasks to members.
  - **Team Member** — sees only tasks assigned to them; can update their status.
- **Task management** — create, read, update, delete with **filters** by status,
  priority, assignee, and a debounced title search, plus pagination.
- **Validation on both ends** — Zod schemas on the client and the server.
- **Premium UI** — modular design system (Button, Input, Select, Modal, Badge,
  Avatar, Skeleton, Toast), status badges, empty/loading states, and a
  responsive table that collapses to cards on mobile.

---

## Tech Stack

| Layer      | Technology                                                        |
| ---------- | ----------------------------------------------------------------- |
| Frontend   | Next.js 14 (App Router), TypeScript, Tailwind CSS, Lucide Icons   |
| Backend    | Node.js, Express.js                                               |
| Database   | MySQL (Sequelize dialect is swappable to PostgreSQL)              |
| ORM        | Sequelize 6 + `sequelize-cli` migrations & seeders                |
| Auth       | JSON Web Tokens (`jsonwebtoken`) + `bcryptjs`                     |
| Validation | Zod (client and server)                                           |

---

## Architecture

The backend follows a strict **Controller → Service → Repository → Model**
separation. Each layer has one job and depends only on the layer beneath it:

```
HTTP Request
   │
   ▼
Routes ──► Middlewares (auth, RBAC, validate)
   │
   ▼
Controller     ← thin: parse request, shape response
   │
   ▼
Service        ← business logic + authorization decisions
   │
   ▼
Repository     ← the only layer that touches Sequelize
   │
   ▼
Model / DB
```

- **Centralized error handling** — every thrown `ApiError` (or Sequelize error)
  is normalized by one middleware into `{ success: false, message, details }`.
- **Consistent response envelope** — success responses are
  `{ success: true, message, data }`, so the frontend branches on one flag.
- **RBAC in two places** — coarse checks at the route (`authorize(ROLES.ADMIN)`)
  and fine-grained ownership checks in the service (a member may only touch
  their own task's status).

On the frontend, UI primitives live in `components/ui`, task-domain components
in `components/tasks`, and all network access goes through a single typed API
client (`lib/api`).

---

## Folder Structure

```
mini-task-manager/
├── README.md
│
├── backend/
│   ├── .env.example              # Copy to .env and fill in
│   ├── .sequelizerc              # Points sequelize-cli at src/
│   ├── package.json
│   └── src/
│       ├── config/
│       │   └── config.js         # DB config per environment (CLI + runtime)
│       ├── migrations/           # Schema: users, tasks
│       ├── seeders/              # Demo users + sample tasks
│       ├── models/
│       │   ├── index.js          # Sequelize bootstrap + associations
│       │   ├── user.model.js     # bcrypt hooks, comparePassword, safe toJSON
│       │   └── task.model.js
│       ├── repositories/         # Data-access layer (only place using Sequelize)
│       │   ├── user.repository.js
│       │   └── task.repository.js
│       ├── services/             # Business logic + authorization
│       │   ├── auth.service.js
│       │   ├── user.service.js
│       │   └── task.service.js
│       ├── controllers/          # Thin request/response handlers (JSDoc'd routes)
│       │   ├── auth.controller.js
│       │   ├── user.controller.js
│       │   └── task.controller.js
│       ├── routes/               # Express routers + per-route middleware
│       │   ├── index.js
│       │   ├── auth.routes.js
│       │   ├── user.routes.js
│       │   └── task.routes.js
│       ├── middlewares/
│       │   ├── auth.middleware.js    # JWT verification -> req.user
│       │   ├── rbac.middleware.js    # authorize(...roles)
│       │   ├── validate.middleware.js# Zod request validation
│       │   └── error.middleware.js   # 404 + centralized error handler
│       ├── validations/          # Zod schemas (auth, task)
│       ├── utils/                # ApiError, ApiResponse, jwt, asyncHandler, constants
│       ├── app.js                # Express app assembly (no listen)
│       └── server.js             # Boot: verify DB, then listen
│
└── frontend/
    ├── .env.local.example
    ├── next.config.mjs
    ├── tailwind.config.ts        # Design tokens (brand color, shadows, motion)
    ├── tsconfig.json
    ├── app/
    │   ├── layout.tsx            # Root: fonts + Auth/Toast providers
    │   ├── globals.css           # Light theme base + skeleton shimmer
    │   ├── page.tsx              # Redirects to /dashboard or /login
    │   ├── login/page.tsx
    │   ├── signup/page.tsx
    │   └── dashboard/
    │       ├── layout.tsx        # AuthGuard + header shell
    │       └── page.tsx          # Stats, filters, task table, modals
    ├── components/
    │   ├── ui/                   # Design system: Button, Input, Select, Textarea,
    │   │                         #   Badge, Avatar, Modal, Skeleton, Toast, EmptyState
    │   ├── tasks/                # TaskTable, TaskFilters, TaskFormModal,
    │   │                         #   DeleteTaskDialog, StatusSelect, StatCard, Pagination
    │   ├── layout/               # AuthGuard, DashboardHeader
    │   └── auth/                 # DemoCredentials helper
    └── lib/
        ├── api/                  # client.ts (fetch wrapper), endpoints.ts (typed calls)
        ├── auth/                 # AuthContext.tsx, token.ts
        ├── hooks/                # useTasks.ts
        ├── types/                # Shared domain types
        ├── utils/                # cn(), formatters
        └── validation/           # Client-side task form schema
```

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **MySQL** ≥ 8 running locally (or update `DB_DIALECT` for PostgreSQL and
  install `pg`/`pg-hstore` instead of `mysql2`)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env          # then edit credentials (see below)
npm run db:create             # create the database
npm run db:migrate            # create users + tasks tables
npm run db:seed               # insert demo users + sample tasks
npm run dev                   # start on http://localhost:5000
```

> **Tip:** `npm run db:reset` re-runs undo → migrate → seed in one shot.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local   # points at http://localhost:5000/api
npm run dev                        # start on http://localhost:3000
```

Open **http://localhost:3000** and sign in with a seed account.

> **macOS note:** port `5000` is often occupied by the AirPlay Receiver.
> If the API fails to bind, set `PORT=5055` in `backend/.env` and update
> `NEXT_PUBLIC_API_URL` accordingly.

---

## Environment Variables

### `backend/.env`

| Variable         | Description                                | Example                    |
| ---------------- | ------------------------------------------ | -------------------------- |
| `PORT`           | API port                                   | `5000`                     |
| `NODE_ENV`       | `development` \| `production` \| `test`    | `development`              |
| `DB_HOST`        | Database host                              | `127.0.0.1`                |
| `DB_PORT`        | Database port                              | `3306`                     |
| `DB_NAME`        | Database name                              | `mini_task_manager`        |
| `DB_USER`        | Database user                              | `root`                     |
| `DB_PASSWORD`    | Database password                          | *(empty for local root)*   |
| `DB_DIALECT`     | `mysql` or `postgres`                      | `mysql`                    |
| `JWT_SECRET`     | Secret used to sign tokens (**required**)  | *long random string*       |
| `JWT_EXPIRES_IN` | Token lifetime                             | `1d`                       |
| `CLIENT_ORIGIN`  | Allowed CORS origin                        | `http://localhost:3000`    |

### `frontend/.env.local`

| Variable              | Description                    | Example                       |
| --------------------- | ----------------------------- | ----------------------------- |
| `NEXT_PUBLIC_API_URL` | Base URL of the API (w/ /api) | `http://localhost:5000/api`   |

---

## Database: Migrations & Seeds

All schema is created through **Sequelize migrations** (no `sync()`), so the
database is reproducible and versioned.

| Command                       | Description                              |
| ----------------------------- | ---------------------------------------- |
| `npm run db:create`           | Create the database                      |
| `npm run db:migrate`          | Apply all pending migrations             |
| `npm run db:migrate:undo`     | Roll back the last migration             |
| `npm run db:migrate:undo:all` | Roll back everything                     |
| `npm run db:seed`             | Insert demo users + tasks                |
| `npm run db:seed:undo`        | Remove seeded data                       |
| `npm run db:reset`            | Undo all → migrate → seed (fresh start)  |

**Schema summary**

- `users` — `id`, `name`, `email` (unique), `password` (bcrypt hash),
  `role` (`admin` \| `member`), timestamps.
- `tasks` — `id`, `title`, `description`, `status`
  (`pending` \| `in_progress` \| `completed`), `priority`
  (`low` \| `medium` \| `high`), `due_date`, `created_by` (FK → users,
  cascade), `assigned_to` (FK → users, set null), timestamps. Indexed on
  `assigned_to`, `status`, and `priority`.

---

## Seed Credentials

| Role                    | Email                       | Password    |
| ----------------------- | --------------------------- | ----------- |
| **Admin / Team Lead**   | `admin@techalphenic.com`    | `Admin123`  |
| **Team Member** (Sarah) | `sarah@techalphenic.com`    | `Member123` |
| **Team Member** (James) | `james@techalphenic.com`    | `Member123` |

The login screen also has one-click **Demo account** buttons that prefill these
credentials for quick evaluation.

---

## Running the Apps

| App      | Dev command   | URL                     |
| -------- | ------------- | ----------------------- |
| Backend  | `npm run dev` | http://localhost:5000   |
| Frontend | `npm run dev` | http://localhost:3000   |

Production: backend `npm start`; frontend `npm run build && npm start`.

---

## API Documentation

Base URL: `http://localhost:5000/api`

All responses use the envelope:

```jsonc
// success
{ "success": true,  "message": "…", "data": { … } }
// error
{ "success": false, "message": "…", "details": { "field": "reason" } }
```

Protected routes require an `Authorization: Bearer <token>` header.

### Auth

| Method | Endpoint       | Access | Body                                   | Description                         |
| ------ | -------------- | ------ | -------------------------------------- | ----------------------------------- |
| POST   | `/auth/signup` | Public | `{ name, email, password }`            | Register (creates a Team Member).   |
| POST   | `/auth/login`  | Public | `{ email, password }`                  | Authenticate; returns user + token. |
| GET    | `/auth/me`     | Auth   | —                                      | Current user's profile.             |

**Example — login**

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@techalphenic.com","password":"Admin123"}'
```

```jsonc
{
  "success": true,
  "message": "Logged in successfully",
  "data": {
    "user": { "id": 1, "name": "Alex Morgan", "email": "admin@techalphenic.com", "role": "admin" },
    "token": "eyJhbGciOiJIUzI1NiІsІ…"
  }
}
```

### Users (Admin only)

| Method | Endpoint         | Access | Description                                  |
| ------ | ---------------- | ------ | -------------------------------------------- |
| GET    | `/users/members` | Admin  | List Team Members (for the assignee picker). |
| GET    | `/users`         | Admin  | List all users.                              |

### Tasks

| Method | Endpoint            | Access                    | Description                                   |
| ------ | ------------------- | ------------------------- | --------------------------------------------- |
| GET    | `/tasks`            | Auth                      | List tasks. Admin → all; Member → own only.   |
| GET    | `/tasks/:id`        | Auth (owner/admin)        | Fetch one task.                               |
| POST   | `/tasks`            | Admin                     | Create & assign a task.                       |
| PUT    | `/tasks/:id`        | Admin                     | Full update.                                  |
| PATCH  | `/tasks/:id/status` | Admin **or** assigned TM  | Update status only.                           |
| DELETE | `/tasks/:id`        | Admin                     | Delete a task.                                |

**Query parameters for `GET /tasks`**

| Param        | Type    | Description                                        |
| ------------ | ------- | ------------------------------------------------- |
| `status`     | enum    | `pending` \| `in_progress` \| `completed`         |
| `priority`   | enum    | `low` \| `medium` \| `high`                       |
| `assignedTo` | number  | Filter by assignee id (admin only, ignored for TM)|
| `search`     | string  | Case-insensitive title match                      |
| `page`       | number  | Page number (default `1`)                         |
| `limit`      | number  | Page size (default `20`, max `100`)               |

**Example — create a task**

```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H 'Content-Type: application/json' \
  -d '{
        "title": "Ship the dashboard",
        "description": "Wire up filters and pagination",
        "priority": "high",
        "status": "pending",
        "dueDate": "2026-09-01",
        "assignedTo": 2
      }'
```

**Example — member updates their task status**

```bash
curl -X PATCH http://localhost:5000/api/tasks/1/status \
  -H "Authorization: Bearer <MEMBER_TOKEN>" \
  -H 'Content-Type: application/json' \
  -d '{"status":"completed"}'
```

**Status codes**

| Code | Meaning                                             |
| ---- | --------------------------------------------------- |
| 200  | OK                                                  |
| 201  | Created                                             |
| 400  | Validation failed (`details` carries field errors) |
| 401  | Missing / invalid / expired token                  |
| 403  | Authenticated but not permitted (RBAC)             |
| 404  | Resource not found                                 |
| 409  | Conflict (e.g. email already registered)           |
| 500  | Unexpected server error                            |

---

## Roles & Permissions Matrix

| Action                         | Admin / Team Lead | Team Member                |
| ------------------------------ | :---------------: | :------------------------: |
| Sign up / Log in               | ✅                | ✅                         |
| View **all** tasks             | ✅                | ❌ (only assigned to them) |
| Create a task                  | ✅                | ❌                         |
| Assign a task to a member      | ✅                | ❌                         |
| Edit a task (all fields)       | ✅                | ❌                         |
| Update task **status**         | ✅ (any task)     | ✅ (own tasks only)        |
| Delete a task                  | ✅                | ❌                         |
| List team members              | ✅                | ❌                         |

> Every rule above is enforced **server-side** in the service layer — the UI
> merely reflects it. The permission boundaries were verified end-to-end
> against a live MySQL database.
```
