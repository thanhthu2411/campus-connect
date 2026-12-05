import { MongoClient } from 'mongodb';

let client;
let database;

export async function connectToDatabase(uri, databaseName) {
  if (database) {
    return database;
  }

  client = new MongoClient(uri);
  await client.connect();
  database = client.db(databaseName);
  await database.command({ ping: 1 });

  return database;
}

export function getDatabase() {
  if (!database) {
    throw new Error('Database has not been connected');
  }

  return database;
}

export async function closeDatabase() {
  if (client) {
    await client.close();
    client = undefined;
    database = undefined;
  }
}
