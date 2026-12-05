# PLAN

## Phase 1: Setup
- [x] client and server folders, root scripts, `.gitignore`, `.env.example`
- [x] Server connects to MongoDB with `MongoClient`; `/api/health` works; page loads in the browser
Done when: `npm run dev` starts both with no errors.

## Phase 2: Login and logout
- [x] `users` collection with unique email index; register, login, logout, me
- [x] Register and login pages, protected pages, logout button
- [x] API tests
Done when: I can register, refresh and stay logged in, and log out.

## Phase 3: Activities
- [x] `events` collection and seed script (8 sample events, mostly future, 2 past)
- [x] Home page
- [x] Activity detail page, opened from each card
- [x] Join / Leave, with tests (no double join, no past join, login required)
Done when: I can join and leave, and the count updates.

## Phase 4: My activities and invite link
- [x] My activities page (Upcoming / Past)
- [x] Copy link button; return to the activity after login
Done when: a shared link opened in a private window leads to a successful join.

## Phase 5: Polish and check
- [x] Phone layout; loading, empty and error states
- [x] Review against every rule in SPEC.md and the security rules in AGENTS.md
- [x] README with setup steps
Done when: a new person can run the app by following the README.
