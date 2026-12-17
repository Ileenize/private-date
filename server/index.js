import { createDatabase } from './db/database.js';
import { createApp } from './app.js';

const database = createDatabase(process.env.DATABASE_PATH || 'server/data/invites.sqlite');
const port = Number(process.env.PORT || 3001);
const host = process.env.HOST || '127.0.0.1';
const server = createApp(database).listen(port, host, () =>
  console.log(`Little Date running at http://${host}:${port}`),
);
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () =>
    server.close(() => {
      database.close();
      process.exit(0);
    }),
  );
}
