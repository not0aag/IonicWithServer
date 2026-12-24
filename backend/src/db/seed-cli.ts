import { loadConfig } from '../config/env.js';
import { openDatabase } from './client.js';
import { migrate } from './migrate.js';
import { reseed } from './seed.js';

const config = loadConfig();
const db = openDatabase(config.dbFile);
migrate(db);
const result = reseed(db);
db.close();
console.log(`Seeded ${result.users} users and ${result.products} products into ${config.dbFile}`);
