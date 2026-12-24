import { loadConfig } from './config/env.js';
import { openDatabase } from './db/client.js';
import { migrate } from './db/migrate.js';
import { seedIfEmpty } from './db/seed.js';
import { createApp } from './app.js';

const config = loadConfig();
const db = openDatabase(config.dbFile);
migrate(db);
const seeded = seedIfEmpty(db);
const app = createApp({ db, config });

app.listen(config.port, () => {
  console.log(`Harbor Market API listening on http://localhost:${config.port}`);
  console.log(`Database: ${config.dbFile} (${seeded.products} products, ${seeded.users} users)`);
});
