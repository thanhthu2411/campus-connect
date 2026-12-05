import 'dotenv/config';
import { createApp } from './app.js';
import { connectToDatabase } from './db/mongo.js';
import { createIndexes } from './db/indexes.js';

const port = Number(process.env.PORT || 3000);
const mongoUri = process.env.MONGO_URI;
const mongoDatabase = process.env.MONGO_DATABASE;

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be set');
}

if (!mongoUri || !mongoDatabase) {
  throw new Error('MONGO_URI and MONGO_DATABASE must be set');
}

const app = createApp();

try {
  await connectToDatabase(mongoUri, mongoDatabase);
  await createIndexes();
  app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
} catch (error) {
  console.error('Unable to connect to MongoDB:', error.message);
  process.exit(1);
}
