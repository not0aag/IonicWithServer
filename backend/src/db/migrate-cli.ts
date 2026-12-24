import { loadConfig } from '../config/env.js';
import { openDatabase } from './client.js';
import { migrate } from './migrate.js';

const config = loadConfig();
const db = openDatabase(config.dbFile);
migrate(db);
db.close();
console.log(`Migrated database at ${config.dbFile}`);
