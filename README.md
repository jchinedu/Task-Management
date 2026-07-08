# Task Manager API

A lightweight, multi-user Task Management REST API with a minimal frontend,
built for the Full Stack Developer (Backend Focus) assessment.

This project was built using **Spec-Driven Development**: every decision
traces back to a written spec before any code was written. See [`docs/`](docs)
for the full trail:

- [`docs/01-constitution.md`](docs/01-constitution.md) — non-negotiable principles
- [`docs/02-spec.md`](docs/02-spec.md) — functional specification (data model, endpoints, validation, frontend behavior)
- [`docs/03-plan.md`](docs/03-plan.md) — technical plan (stack, folder structure, schema)
- [`docs/04-tasks.md`](docs/04-tasks.md) — the implementation task breakdown

## Stack

- **Backend**: Node.js + Express
- **Database**: MySQL
- **Auth**: JWT (`jsonwebtoken`) + bcrypt password hashing
- **Frontend**: plain HTML/CSS/vanilla JS (no framework, no build step)
- **Tests**: Jest + Supertest (22 tests covering auth, CRUD, ownership isolation, validation)

## Prerequisites

- Node.js 18+ and npm
- A MySQL server (8.x) or MariaDB, running and reachable
- `mysql` client is convenient but not required — the migration script creates
  the database for you

## 1. Clone and install

```bash
git clone <your-repo-url>
cd task-manager-api/backend
npm install
```

## 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_USER=taskapp
DB_PASSWORD=your_mysql_password
DB_NAME=task_manager

JWT_SECRET=some_long_random_string   # required, no default
JWT_EXPIRES_IN=1h
BCRYPT_ROUNDS=10

TEST_DB_NAME=task_manager_test
```

If you don't already have a MySQL user for this project, create one:

```sql
CREATE USER 'taskapp'@'localhost' IDENTIFIED BY 'your_mysql_password';
GRANT ALL PRIVILEGES ON task_manager.* TO 'taskapp'@'localhost';
GRANT ALL PRIVILEGES ON task_manager_test.* TO 'taskapp'@'localhost';
FLUSH PRIVILEGES;
```

## 3. Run migrations

```bash
npm run migrate
```

This creates the `task_manager` database (if it doesn't exist) and the
`users`, `tasks`, and `token_denylist` tables.

## 4. Start the API

```bash
npm start          # production
npm run dev         # with nodemon, auto-restart on changes
```

The API is now listening on `http://localhost:3000`. Verify with:

```bash
curl http://localhost:3000/api/health
# {"status":"ok"}
```

## 5. Run the frontend

The frontend is fully static — no build step. Open `frontend/index.html`
directly in a browser, or serve it with any static server, e.g.:

```bash
cd frontend
npx serve .
```

The frontend expects the API at `http://localhost:3000/api` (see
`frontend/js/api.js` — change `API_BASE` if your API runs elsewhere).

## 6. Run tests

Tests run against a **separate** database (`TEST_DB_NAME`, default
`task_manager_test`) so they never touch your dev data.

```bash
npm run migrate:test   # not a separate script — see note below
NODE_ENV=test npm run migrate
NODE_ENV=test npm test
```

(`NODE_ENV=test` makes the app read `TEST_DB_NAME` instead of `DB_NAME` — see
`src/config/env.js`.)

## API Reference

Full endpoint documentation: [`docs/02-spec.md`](docs/02-spec.md#3-endpoints).

Quick summary — all paths prefixed `/api`:

| Method | Path                | Auth | Description                       |
|--------|---------------------|------|-------------------------------------|
| GET    | `/health`           | no   | Liveness check                     |
| POST   | `/auth/register`    | no   | Create an account                  |
| POST   | `/auth/login`       | no   | Get a JWT                          |
| POST   | `/auth/logout`      | yes  | Invalidate the current token       |
| GET    | `/tasks`            | yes  | List your tasks (`?status=&priority=`) |
| GET    | `/tasks/:id`        | yes  | Get one task                       |
| POST   | `/tasks`            | yes  | Create a task                      |
| PATCH  | `/tasks/:id`        | yes  | Update a task (partial)            |
| DELETE | `/tasks/:id`        | yes  | Delete a task                      |

A ready-to-import Postman collection is at
[`docs/task-manager.postman_collection.json`](docs/task-manager.postman_collection.json).

## Security notes

- Passwords are hashed with bcrypt (cost factor configurable via `BCRYPT_ROUNDS`).
- JWTs carry a `jti`; logging out adds that `jti` to a `token_denylist` table
  so the token is rejected for the remainder of its natural lifetime.
- Every task route checks `task.user_id === req.user.id` before allowing
  read/update/delete — cross-user access returns `403`, covered by
  `tests/ownership.test.js`.
- No secrets are hardcoded; everything sensitive comes from `.env`
  (`.env` is gitignored, only `.env.example` is committed).

## Project structure

```
task-manager-api/
├── docs/                # Spec-driven development trail + API docs
├── backend/
│   ├── src/
│   │   ├── config/       # env loading, MySQL pool
│   │   ├── controllers/  # request handlers
│   │   ├── middleware/   # auth, validation, error handling
│   │   ├── models/       # SQL queries
│   │   ├── routes/       # route + validator wiring
│   │   └── db/migrations/
│   ├── tests/            # Jest + Supertest
│   └── server.js
└── frontend/              # static HTML/CSS/JS
```

## Known limitations (out of scope, see spec §7)

Password reset, pagination, roles/permissions beyond single ownership, and
real-time updates were intentionally left out of scope for this assessment.
"# Task-Management-API" 
