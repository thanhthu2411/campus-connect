import { getDatabase } from './mongo.js';

export async function createIndexes() {
  await getDatabase().collection('users').createIndex({ email: 1 }, { unique: true });
  await getDatabase().collection('events').createIndex({ startsAt: 1 });
}
