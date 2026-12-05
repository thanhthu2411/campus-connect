# Campus Connect

Campus Connect helps international students discover and join campus activities.

## Requirements

- Node.js 20 or newer
- A MongoDB database, either local MongoDB or MongoDB Atlas

## Setup

From the project folder, install dependencies:

```powershell
npm install
```

Create a local environment file from the example:

```powershell
Copy-Item .env.example .env
```

Open `.env` and set:

```env
NODE_ENV=development
PORT=3000
MONGO_URI=your-mongodb-connection-string
MONGO_DATABASE=campus-connect
JWT_SECRET=use-a-long-random-secret
```

Keep `.env` private. It is ignored by Git.

## Run the app

Seed the sample activities once the database settings are ready:

```powershell
npm run seed
```

Start the client and server together:

```powershell
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The API runs on port 3000, and Vite proxies `/api` requests to it.

## Commands

```powershell
npm run dev     # start client and server
npm test        # run API tests
npm run build   # build the client for production
npm run seed    # add the sample activities safely
```

The API tests use `mongodb-memory-server`. Its first run may download a MongoDB test binary before the tests begin.

For production, run `npm run build` before starting the server. Express serves the generated React files from `client/dist`, including direct links to activity pages.

## Main routes

- `/register` - create an account
- `/login` - log in
- `/` - upcoming activities; login required
- `/events/:id` - public activity detail page
- `/my-activities` - joined activities; login required

## Security notes

- Passwords are hashed with bcrypt.
- Authentication uses a JWT stored in an httpOnly cookie.
- Password hashes and attendee identities are never returned to the client.
- Login and registration are rate-limited.
- Never commit `.env` or real secrets.

