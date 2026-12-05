import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';
import { getDatabase } from '../db/mongo.js';

const passwordRounds = 12;

function publicUser(user) {
  return { id: user._id.toString(), name: user.name, email: user.email };
}

function setAuthCookie(response, userId) {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
  response.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function validateCredentials(body) {
  const input = body && typeof body === 'object' ? body : {};
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const password = typeof input.password === 'string' ? input.password : '';

  if (!name || !email || !password) return { error: 'Name, email, and password are required' };
  if (!email.includes('@') || email.length > 254) return { error: 'Enter a valid email address' };
  if (password.length < 8) return { error: 'Password must be at least 8 characters' };
  if (name.length > 100) return { error: 'Name is too long' };

  return { name, email, password };
}

export async function register(request, response) {
  const values = validateCredentials(request.body);
  if (values.error) return response.status(400).json({ error: values.error });

  const users = getDatabase().collection('users');
  const existingUser = await users.findOne({ email: values.email }, { projection: { _id: 1 } });
  if (existingUser) return response.status(409).json({ error: 'An account with that email already exists' });

  const user = {
    name: values.name,
    email: values.email,
    passwordHash: await bcrypt.hash(values.password, passwordRounds),
    createdAt: new Date(),
  };

  try {
    const result = await users.insertOne(user);
    user._id = result.insertedId;
  } catch (error) {
    if (error.code === 11000) return response.status(409).json({ error: 'An account with that email already exists' });
    throw error;
  }

  setAuthCookie(response, user._id.toString());
  return response.status(201).json({ user: publicUser(user) });
}

export async function login(request, response) {
  const input = request.body && typeof request.body === 'object' ? request.body : {};
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const password = typeof input.password === 'string' ? input.password : '';
  if (!email || !password) return response.status(400).json({ error: 'Email and password are required' });

  const user = await getDatabase().collection('users').findOne({ email });
  const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!passwordMatches) return response.status(401).json({ error: 'Invalid email or password' });

  setAuthCookie(response, user._id.toString());
  return response.json({ user: publicUser(user) });
}

export function logout(_request, response) {
  response.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  return response.status(204).send();
}

export async function me(request, response) {
  if (!ObjectId.isValid(request.userId)) return response.status(401).json({ error: 'Authentication required' });

  const user = await getDatabase().collection('users').findOne(
    { _id: new ObjectId(request.userId) },
    { projection: { passwordHash: 0 } },
  );
  if (!user) return response.status(401).json({ error: 'Authentication required' });

  return response.json({ user: publicUser(user) });
}
