import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { closeDatabase, connectToDatabase, getDatabase } from '../src/db/mongo.js';
import { createIndexes } from '../src/db/indexes.js';

process.env.JWT_SECRET = 'test-secret-that-is-long-enough';
process.env.NODE_ENV = 'test';

let mongo;
const app = createApp();

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await connectToDatabase(mongo.getUri(), 'campus-connect-test');
  await createIndexes();
}, 120000);

beforeEach(async () => {
  await getDatabase().collection('users').deleteMany({});
  await getDatabase().collection('events').deleteMany({});
});

afterAll(async () => {
  await closeDatabase();
  if (mongo) await mongo.stop();
});

describe('authentication API', () => {
  it('registers a user, sets a cookie, and returns a safe user', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Mina Student', email: 'MINA@example.com', password: 'password123',
    });

    expect(response.status).toBe(201);
    expect(response.body.user).toEqual({
      id: expect.any(String), name: 'Mina Student', email: 'mina@example.com',
    });
    expect(response.body.user.passwordHash).toBeUndefined();
    expect(response.headers['set-cookie'][0]).toContain('token=');
  });

  it('rejects short passwords and duplicate emails', async () => {
    const invalid = await request(app).post('/api/auth/register').send({ name: 'Mina', email: 'mina@example.com', password: 'short' });
    expect(invalid.status).toBe(400);

    await request(app).post('/api/auth/register').send({ name: 'Mina', email: 'mina@example.com', password: 'password123' });
    const duplicate = await request(app).post('/api/auth/register').send({ name: 'Other', email: 'MINA@example.com', password: 'password123' });
    expect(duplicate.status).toBe(409);
  });

  it('logs in, reads the current user, and logs out', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({ name: 'Mina', email: 'mina@example.com', password: 'password123' });
    const login = await agent.post('/api/auth/login').send({ email: 'MINA@example.com', password: 'password123' });
    expect(login.status).toBe(200);

    const currentUser = await agent.get('/api/auth/me');
    expect(currentUser.status).toBe(200);
    expect(currentUser.body.user.email).toBe('mina@example.com');

    const logout = await agent.post('/api/auth/logout');
    expect(logout.status).toBe(204);
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });

  it('protects the current-user endpoint', async () => {
    const response = await request(app).get('/api/auth/me');
    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: 'Authentication required' });
  });
});

describe('events API', () => {
  it('shows public event details without attendee identities', async () => {
    const result = await getDatabase().collection('events').insertOne({
      title: 'Conversation Café', description: 'Practice English together.', location: 'Global Center',
      startsAt: new Date(Date.now() + 86400000), attendees: [],
    });

    const response = await request(app).get(`/api/events/${result.insertedId}`);
    expect(response.status).toBe(200);
    expect(response.body.event.attendeesCount).toBe(0);
    expect(response.body.event.attendees).toBeUndefined();
  });

  it('requires login, prevents duplicate joins, and allows leaving', async () => {
    const result = await getDatabase().collection('events').insertOne({
      title: 'Board Games', description: 'Games and snacks.', location: 'Lounge',
      startsAt: new Date(Date.now() + 86400000), attendees: [],
    });
    const id = result.insertedId.toString();
    expect((await request(app).post(`/api/events/${id}/join`)).status).toBe(401);

    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({ name: 'Mina', email: 'mina-events@example.com', password: 'password123' });
    const joined = await agent.post(`/api/events/${id}/join`);
    expect(joined.status).toBe(200);
    expect(joined.body.event).toMatchObject({ attendeesCount: 1, joined: true });

    const mine = await agent.get('/api/me/events');
    expect(mine.status).toBe(200);
    expect(mine.body.events).toHaveLength(1);
    expect(mine.body.events[0].id).toBe(id);

    expect((await agent.post(`/api/events/${id}/join`)).status).toBe(409);
    const left = await agent.delete(`/api/events/${id}/join`);
    expect(left.status).toBe(200);
    expect(left.body.event).toMatchObject({ attendeesCount: 0, joined: false });
  });

  it('does not allow joining a past event', async () => {
    const result = await getDatabase().collection('events').insertOne({
      title: 'Past Event', description: 'Already finished.', location: 'Old Hall',
      startsAt: new Date(Date.now() - 86400000), attendees: [],
    });
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({ name: 'Mina', email: 'mina-past@example.com', password: 'password123' });

    const response = await agent.post(`/api/events/${result.insertedId}/join`);
    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'You cannot join a past activity' });
  });
});
