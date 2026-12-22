import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { isDatabaseEmpty, seedDatabase } from './lib/seed.js';
import { initStore } from './store/index.js';

async function main() {
  const config = loadConfig();
  const store = await initStore(config);

  if (store.mode === 'mongodb' && (await isDatabaseEmpty())) {
    if (config.autoSeed) {
      const counts = await seedDatabase();
      console.log(`Database was empty — seeded sample data ${JSON.stringify(counts)}`);
    } else {
      console.warn('Warning: the database is empty. Run `npm run seed` (or set AUTO_SEED=true).');
    }
  }

  const app = createApp(store, config);
  app.listen(config.port, () => {
    console.log(`Ask Without Asking API listening on http://localhost:${config.port}/api`);
    console.log(`Anonymous request logging: ${config.requestLoggingEnabled ? 'ON (opt-in per request)' : 'OFF'}`);
  });
}

main().catch((err) => {
  console.error('Failed to start the server:', err);
  process.exit(1);
});
