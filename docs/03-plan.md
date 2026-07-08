# Technical Plan

Translates 02-spec.md into concrete architecture. Decisions here are constrained
by the constitution; nothing here introduces new behavior not already in the spec.

## Stack

- **Runtime**: Node.js (LTS), CommonJS.
- **Framework**: Express 4.
- **Database**: MySQL 8, accessed via `mysql2/promise` with a connection pool
  (no ORM — keeps the schema and queries explicit and easy to review).
- **Auth**: `jsonwebtoken` for signing/verifying, `bcrypt` for hashing.
- **Validation**: hand-written validator middleware (`express-validator` is
  allowed but a lightweight custom validator keeps dependencies minimal and the
  logic auditable — chosen: `express-validator` for speed and reliability).
- **Frontend**: static HTML/CSS/vanilla JS served separately (opened directly or
  via a tiny static server), talking to the API via `fetch`.
- **Testing**: `jest` + `supertest` against a test database.
- **Migrations**: plain `.sql` files run by a small Node script (no migration
  framework dependency — keeps setup reproducible with just `mysql` CLI or the
  provided script).

## Folder structure

```
task-manager-api/
├── docs/                       # this SDD trail
├── backend/
│   ├── src/
│   │   ├── config/             # env loading, db pool, jwt config
│   │   ├── controllers/        # request handlers (auth, tasks)
│   │   ├── middleware/         # authenticate, validate, error handler
│   │   ├── models/             # DB access functions (userModel, taskModel, tokenDenylistModel)
│   │   ├── routes/             # route definitions per resource
│   │   ├── utils/              # helpers (jwt sign/verify, password hash)
│   │   ├── db/migrations/      # .sql migration files + runner
│   │   └── app.js              # express app assembly (no listen)
│   ├── tests/                  # jest + supertest
│   ├── server.js                # entrypoint (app.listen)
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── index.html
│   ├── css/styles.css
│   └── js/{api.js, auth.js, dashboard.js, main.js}
└── README.md
```

## Data flow / request lifecycle

`route → validate middleware → authenticate middleware (if protected) →
controller → model (SQL) → controller formats response → error handler catches
thrown errors centrally.`

## Auth implementation details

- JWT payload: `{ sub: userId, jti: uuid, iat, exp }`.
- Logout: insert `{jti, expires_at}` into a `token_denylist` table; the auth
  middleware rejects any token whose `jti` is present in that table. A cleanup
  query (or cron-like check on read) ignores/removes expired denylist rows.
- Passwords hashed with bcrypt, salt rounds from env (`BCRYPT_ROUNDS`, default 10).

## Database schema (MySQL)

```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  due_date DATE,
  priority ENUM('low','medium','high') NOT NULL DEFAULT 'medium',
  status ENUM('todo','inprogress','done') NOT NULL DEFAULT 'todo',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_status (user_id, status),
  INDEX idx_user_priority (user_id, priority)
);

CREATE TABLE token_denylist (
  jti VARCHAR(36) PRIMARY KEY,
  expires_at DATETIME NOT NULL
);
```

Indexes chosen to match the spec's filter query pattern
(`WHERE user_id = ? AND status = ?` / `AND priority = ?`).

## Environment variables (`.env`)

```
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=taskapp
DB_PASSWORD=
DB_NAME=task_manager
JWT_SECRET=
JWT_EXPIRES_IN=1h
BCRYPT_ROUNDS=10
```

## Testing strategy

- Unit-ish: model functions tested against a real test MySQL DB (simplest,
  most honest given raw SQL — no mocking a query builder that doesn't exist).
- Integration: supertest hits the Express app for each endpoint in the spec's
  endpoint table — happy path + at least one error path each.
- Ownership isolation gets its own dedicated test: user A cannot read/update/
  delete user B's task (403), confirming constitution principle I.

## Non-goals (carried from spec §7)

Pagination, password reset, roles, websockets — explicitly not built.
