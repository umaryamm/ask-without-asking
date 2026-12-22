import mongoose from 'mongoose';
import type { AppConfig } from '../config.js';
import type { DataStore } from './DataStore.js';
import { MemoryStore } from './MemoryStore.js';
import { MongoStore } from './MongoStore.js';

export type { DataStore } from './DataStore.js';

/**
 * Picks the data mode:
 *  - DATA_MODE=demo                → in-memory sample data, no database needed
 *  - DATA_MODE=mongodb             → MongoDB required; startup fails if unreachable
 *  - DATA_MODE=auto (default)      → try MongoDB, fall back to demo mode with a warning
 */
export async function initStore(config: AppConfig, log: (msg: string) => void = console.log): Promise<DataStore> {
  if (config.dataMode === 'demo' || !config.mongoUri) {
    if (config.dataMode === 'mongodb') throw new Error('DATA_MODE=mongodb but MONGODB_URI is not set.');
    log('Data mode: DEMO (in-memory sample data). Set MONGODB_URI to use MongoDB.');
    return new MemoryStore();
  }
  try {
    await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 4000 });
    log(`Data mode: MONGODB (${mongoose.connection.name})`);
    return new MongoStore();
  } catch (err) {
    if (config.dataMode === 'mongodb') throw err;
    log(`Could not reach MongoDB (${(err as Error).message}). Falling back to DEMO mode.`);
    return new MemoryStore();
  }
}
