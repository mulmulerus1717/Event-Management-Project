import http from 'node:http';
import { createApp } from './app.js';
import { sequelize } from './config/database.js';
import { describeConnectionError } from './config/describeConnectionError.js';
import { env } from './config/env.js';
import { createContainer } from './container.js';
import { attachSessionSocket } from './sockets/sessionSocket.js';

try {
  await sequelize.authenticate();
} catch (error) {
  console.error(describeConnectionError(error, env) ?? error);
  process.exit(1);
}

const container = createContainer();
const server = http.createServer(createApp(container));
attachSessionSocket(server, { ...container, clientOrigin: env.CLIENT_ORIGIN });

server.listen(env.PORT, () => console.log(`API ready at http://localhost:${env.PORT}/api`));
