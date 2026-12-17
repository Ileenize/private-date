import { existsSync } from 'node:fs';
import { createDatabase } from './database.js';

const dbPath = process.env.DATABASE_PATH || 'server/data/invites.sqlite';
const updatesOnly = process.argv.includes('--updates-only');
const token = process.argv.find((arg, index) => index >= 2 && !arg.startsWith('--'));

if (!existsSync(dbPath)) {
  console.log(`No database found at ${dbPath}`);
  process.exit(0);
}

const database = createDatabase(dbPath);
try {
  const rows = database.getHistory(token).filter((row) => !updatesOnly || row.action !== 'INSERT');
  if (rows.length === 0) {
    console.log(updatesOnly ? 'No updates or deletes recorded.' : 'No history records found.');
  } else {
    console.log(JSON.stringify(rows, null, 2));
  }
} finally {
  database.close();
}
