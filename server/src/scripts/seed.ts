import mongoose from 'mongoose';
import { loadConfig } from '../config.js';
import { seedDatabase } from '../lib/seed.js';

/** `npm run seed` — loads the clearly-labelled SAMPLE directory into MongoDB. */
async function run() {
  const config = loadConfig();
  if (!config.mongoUri) {
    console.error('MONGODB_URI is not set. Copy server/.env.example to server/.env and set it first.');
    console.error('(You do not need to seed anything for demo mode.)');
    process.exit(1);
  }
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 });
  const counts = await seedDatabase();
  console.log('Seeded SAMPLE data (demo entries, not real staff):', counts);
  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error('Seeding failed:', err.message);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
