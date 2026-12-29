import http from 'node:http';
import { createApp } from './app.js';
import { sequelize } from './config/database.js';
import { describeConnectionError } from './config/describeConnectionError.js';
import { env } from './config/env.js';

try {
  await sequelize.authenticate();
} catch (error) {
  console.error(describeConnectionError(error, env) ?? error);
  process.exit(1);
}

const server = http.createServer(createApp());
server.listen(env.PORT, () => console.log(`API ready at http://localhost:${env.PORT}/api`));
