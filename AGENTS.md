# AGENTS.md

## Project
A web app that helps international students connect through campus activities.
Requirements are in `SPEC.md`. Build order is in `PLAN.md`. Read both before any task.

## Tech stack
- JavaScript (ES modules), no TypeScript
- Frontend: React + Vite, React Router, CSS Modules
- Backend: Node.js + Express
- Database: MongoDB with the official `mongodb` Node driver (`MongoClient`). Do NOT use Mongoose.
- Auth: JWT in an httpOnly cookie, passwords hashed with bcrypt
- Tests: Vitest; Supertest and mongodb-memory-server for the API
- Use current stable versions. Ask before adding other major libraries.

## Folder structure
- `client/src/`: `api/`, `components/`, `pages/`, `context/`
- `server/src/`: `db/`, `routes/`, `controllers/`, `middleware/`, `seed.js`
- `server/tests/`

## Commands (create these in the root package.json and keep them working)
- `npm run dev`: start client and server together
- `npm test`: run all tests
- `npm run build`: build the client
- `npm run seed`: add sample events (safe to run twice)

## How to work
- Do ONE phase of `PLAN.md` at a time, then stop and wait.
- Before coding, briefly list the files you will create or change.
- After coding, run the tests and the build. Fix failures before saying you are done.
- Never delete or weaken a test to make it pass.
- Do not add features that are not in `SPEC.md`.
- Tick finished items in `PLAN.md`.
- The owner is a beginner with AI-built projects. End each phase by explaining in
  simple words what you built, how to try it, and what they must do themselves.

## Code rules
- Small files, clear names. Comment only where the reason is not obvious.
- API routes start with `/api`. Errors return `{ "error": "message" }` with a correct status code.
- Validate all input on the server.
- Create one `MongoClient` in `server/src/db/`, connect once at startup and reuse it.
- Create indexes at startup, including a unique index on `users.email`.
- Check ids with `ObjectId.isValid` before querying.
- Only put validated values of the expected type into queries (blocks query injection).
- In development, Vite proxies `/api` to Express.

## Security rules
- Never commit `.env`. Keep `.env.example` current with placeholder values.
- Never hard-code secrets or database addresses.
- Never return password hashes.
- Take the user's identity from the verified cookie, never from the request body.
- Cookie: `httpOnly`, `sameSite=lax`, `secure` in production.
- Rate-limit register and login.
- Ask before any command that deletes data or files.
