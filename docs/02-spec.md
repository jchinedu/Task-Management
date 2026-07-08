# Specification: Task Management API

Defines *what* the system does. No implementation detail (frameworks, file layout,
libraries) belongs in this document — see 03-plan.md for that.

## 1. Domain model

### User
| field         | type        | rules                                      |
|---------------|-------------|---------------------------------------------|
| id            | integer PK  | auto-increment                             |
| email         | string      | unique, required, valid email format       |
| password_hash | string      | required, never exposed via API            |
| created_at    | datetime    | set on insert                              |

### Task
| field       | type      | rules                                                   |
|-------------|-----------|----------------------------------------------------------|
| id          | integer PK| auto-increment                                          |
| user_id     | integer FK| required, references User.id, cascade delete            |
| title       | string    | required, 1–150 chars                                   |
| description | text      | optional, max 2000 chars                                 |
| due_date    | date      | optional, ISO 8601 (`YYYY-MM-DD`)                        |
| priority    | enum      | one of `low`, `medium`, `high`; default `medium`         |
| status      | enum      | one of `todo`, `inprogress`, `done`; default `todo`      |
| created_at  | datetime  | set on insert                                             |
| updated_at  | datetime  | updated on every modification                             |

## 2. Authentication behavior

- **Registration**: given a unique email + password (min 8 chars), a user account
  is created with a bcrypt-hashed password. Duplicate email → 409 conflict.
- **Login**: given valid email + password, a signed JWT is returned. The JWT
  encodes the user's id and an expiry (default 1 hour, configurable). Invalid
  credentials → 401, response identical whether the email doesn't exist or the
  password is wrong (no user enumeration).
- **Authenticated requests**: token is sent as `Authorization: Bearer <token>`.
  Missing/invalid/expired token → 401.
- **Logout**: token invalidation via a server-side denylist of token ids (jti)
  keyed by expiry, so logged-out tokens are rejected until they would have
  expired naturally anyway.

## 3. Endpoints

All endpoints prefixed `/api`. All responses are JSON. All list responses are
plain arrays unless stated otherwise.

### Auth
| Method | Path                | Auth? | Body                          | Success | Errors             |
|--------|---------------------|-------|--------------------------------|---------|---------------------|
| POST   | /api/auth/register  | no    | `{email, password}`            | 201 user (no hash) | 400 invalid, 409 duplicate |
| POST   | /api/auth/login      | no    | `{email, password}`            | 200 `{token, user}` | 401 invalid creds |
| POST   | /api/auth/logout     | yes   | –                               | 200 `{message}` | 401 |

### Tasks (all require auth; all scoped to the requesting user)
| Method | Path             | Body                                   | Success | Errors                 |
|--------|------------------|------------------------------------------|---------|-------------------------|
| GET    | /api/tasks       | query: `status`, `priority` (optional)   | 200 `[task]` | 401 |
| GET    | /api/tasks/:id   | –                                         | 200 task | 401, 403 (not owner), 404 |
| POST   | /api/tasks       | `{title, description?, due_date?, priority?, status?}` | 201 task | 400, 401 |
| PATCH  | /api/tasks/:id   | any subset of task-writable fields        | 200 task | 400, 401, 403, 404 |
| DELETE | /api/tasks/:id   | –                                         | 200 `{message}` | 401, 403, 404 |

Filtering: `GET /api/tasks?status=todo&priority=high` returns only the
requesting user's tasks matching both filters (AND, not OR) when both are given.

### Health
| Method | Path        | Auth? | Purpose                    |
|--------|-------------|-------|------------------------------|
| GET    | /api/health | no    | liveness check, returns 200 |

## 4. Error response shape

Every error response has the shape:
```json
{ "error": "human readable message" }
```
Validation errors additionally include a `details` array of `{field, message}`.

## 5. Validation rules (summary)

- `email`: RFC-shaped, required, lowercased before storage.
- `password`: min 8 characters. Never returned in any response.
- `title`: required, trimmed, 1–150 chars.
- `priority`: must be one of the enum values if provided.
- `status`: must be one of the enum values if provided.
- `due_date`: must parse as a valid date if provided.
- Unknown fields in a request body are ignored, not rejected.

## 6. Frontend behavior

Single-page-feeling app (no framework, no routing library) with two views:

1. **Auth view** — tabs or toggle between Login and Register forms. On success,
   token is stored in memory (JS variable) and localStorage is used only for the
   token string so a page refresh doesn't force re-login (acceptable for this
   assessment scope — no other sensitive data is persisted client-side).
2. **Dashboard view** — shown once authenticated:
   - Task creation form (title, description, due date, priority).
   - Filter controls (status, priority).
   - Task list, each item showing all fields, with:
     - a status dropdown that PATCHes on change,
     - an edit affordance for title/description/due date/priority,
     - a delete button.
   - Logout button.
   - Basic inline error/success messaging — no alerts.

## 7. Out of scope

- Password reset / email verification.
- Pagination (dataset is assumed small for this assessment).
- Roles/permissions beyond single-owner tasks.
- Real-time updates (websockets, polling).
