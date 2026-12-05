import 'dotenv/config';
import { createIndexes } from './db/indexes.js';
import { closeDatabase, connectToDatabase, getDatabase } from './db/mongo.js';

const events = [
  {
    seedKey: 'welcome-lunch-2026-11-07', title: 'International Welcome Lunch',
    description: 'Share a meal with students from around the world and learn about campus resources.',
    location: 'Student Union, Room 101', startsAt: new Date('2026-11-07T12:00:00-07:00'),
  },
  {
    seedKey: 'fall-hike-2026-11-20', title: 'Fall Colors Hike',
    description: 'Take an easy trail walk and enjoy the last colors of the season with new friends.',
    location: 'Meet at the Main Gate', startsAt: new Date('2026-11-20T10:00:00-07:00'),
  },
  {
    seedKey: 'conversation-cafe-2027-01-12', title: 'Conversation Café',
    description: 'Practice everyday English in a relaxed café-style gathering with friendly conversation prompts.',
    location: 'Global Center Lounge', startsAt: new Date('2027-01-12T16:00:00-07:00'),
  },
  {
    seedKey: 'cooking-night-2027-01-18', title: 'Global Cooking Night',
    description: 'Bring a favorite recipe or learn a new one during an evening of shared cooking.',
    location: 'Community Kitchen', startsAt: new Date('2027-01-18T18:30:00-07:00'),
  },
  {
    seedKey: 'career-workshop-2027-01-25', title: 'Career Skills Workshop',
    description: 'Learn practical tips for campus jobs, internships, and introducing yourself to employers.',
    location: 'Library Learning Lab', startsAt: new Date('2027-01-25T15:00:00-07:00'),
  },
  {
    seedKey: 'board-games-2027-02-03', title: 'Board Games & Snacks',
    description: 'Drop in for simple games, snacks, and a low-pressure way to meet people.',
    location: 'Recreation Center Lounge', startsAt: new Date('2027-02-03T19:00:00-07:00'),
  },
  {
    seedKey: 'winter-festival-2027-02-12', title: 'Winter Lights Festival',
    description: 'Enjoy music, warm drinks, and student performances at the annual winter celebration.',
    location: 'Campus Quad', startsAt: new Date('2027-02-12T18:00:00-07:00'),
  },
  {
    seedKey: 'study-break-2027-02-20', title: 'Study Break Picnic',
    description: 'Take a break from studying with outdoor games and snacks before the next busy week.',
    location: 'Riverside Lawn', startsAt: new Date('2027-02-20T13:00:00-07:00'),
  },
];

if (!process.env.MONGO_URI || !process.env.MONGO_DATABASE) {
  throw new Error('MONGO_URI and MONGO_DATABASE must be set');
}

try {
  await connectToDatabase(process.env.MONGO_URI, process.env.MONGO_DATABASE);
  await createIndexes();
  const collection = getDatabase().collection('events');

  for (const event of events) {
    await collection.updateOne(
      { seedKey: event.seedKey },
      { $setOnInsert: { ...event, attendees: [] } },
      { upsert: true },
    );
  }

  console.log(`Seeded ${events.length} sample activities.`);
} finally {
  await closeDatabase();
}
