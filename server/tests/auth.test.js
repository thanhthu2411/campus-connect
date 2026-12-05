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
