# SPEC: Campus connection app for international students

## Users
International students at one campus.

## Features
1. **Account**: register (name, email, password of 8+ characters), log in, log out.
   Stay logged in after refreshing the page.
2. **Home**: upcoming campus activities, soonest first. Each card shows title,
   date and time, location, short description, number going, a Join / Leave
   button and a Copy link button. Clicking a card opens its detail page.
3. **Activity detail page** (`/events/:id`): title, full description, date and time,
   location, number going, Join / Leave, Copy link and a way back to Home.
   Show a "not found" message for an unknown activity.
4. **Invite**: Copy link copies the detail page address and shows "Link copied".
5. **My activities**: activities I joined, split into Upcoming and Past.
   Each one opens its detail page.

## Rules
- Anyone with a link can view an activity page. Joining requires login; after
  logging in or registering, return the person to that activity.
- Home and My activities require login.
- A user cannot join the same activity twice, or join a past one.
- Attendee names and emails are not shown publicly, only the count.
- Activities come from the seed script. There is no create-activity screen.

## Pages
`/register`, `/login`, `/` (home), `/events/:id`, `/my-activities`

## Data (MongoDB collections `users` and `events`)
- User: name, email (unique, lowercase), passwordHash, createdAt
- Event: title, description, location, startsAt, attendees (array of user ObjectIds)

## API
- POST `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`
- GET `/api/auth/me`
- GET `/api/events` (upcoming), GET `/api/events/:id`
- POST and DELETE `/api/events/:id/join`
- GET `/api/me/events`

## Design
Mobile first, clean and friendly, simple English. Show loading, empty and error
states. Show times in the viewer's local time. Forms have labels and work by keyboard.

## Not included
Chat, connections or friend lists, profiles, notifications, admin panel, password reset,
email verification.

## Later (do NOT build now)
Users connect with each other and choose which connections to invite to an activity.
