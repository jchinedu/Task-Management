# Constitution

Non-negotiable principles for this project. Every spec, plan, task, and line of code
must be traceable back to one of these. If a decision conflicts with a principle,
the principle wins.

## I. Security is not optional
- Passwords are never stored or logged in plaintext. bcrypt, cost factor ≥ 10.
- JWTs are signed with a secret loaded from environment, never hardcoded.
- Every task-related route is protected. No route computes results before verifying
  the token belongs to a real, active user.
- A user can only ever read, update, or delete rows where `user_id` matches their
  own authenticated id. This is enforced at the query level, not just the UI level.
- No secret, credential, or connection string is ever committed to source control.

## II. The API is the contract
- Every endpoint speaks JSON in, JSON out.
- HTTP methods and status codes are used correctly (POST=create/201, GET=200,
  PATCH/PUT=200, DELETE=200/204, validation errors=400, auth errors=401/403,
  not found=404, conflicts=409, server errors=500).
- The API works correctly with `curl`/Postman with zero knowledge of the frontend.
  The frontend is just one consumer of the contract.

## III. Spec before code
- No implementation detail is decided until the spec (02-spec.md) describes the
  behavior it implements.
- If an ambiguity is found during implementation, the spec is updated first, then
  the code follows.

## IV. Simplicity over cleverness
- This is a mid-level assessment project, not a production system. Prefer the
  boring, readable solution over the abstracted, "extensible" one.
- No feature is built that isn't in the spec. No premature abstraction.

## V. Reproducibility
- A reviewer with a fresh machine, Node.js, and MySQL can get the project running
  by following the README exactly, with no undocumented steps.
- All configuration lives in environment variables, documented in `.env.example`.

## VI. Testability
- Business logic (auth, ownership checks, validation) is written so it can be
  tested without spinning up the full HTTP stack where practical.
- Every endpoint in the spec has at least one corresponding test.
