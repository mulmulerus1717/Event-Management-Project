import { Sequelize } from 'sequelize';
import { env } from './env.js';

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '::1'];

// MySQL 8 sends a public key on a user's first login without TLS. Accepting that key is
// safe on this machine only: on a network, someone in between could swap it.
export const driverOptions = { allowPublicKeyRetrieval: LOCAL_HOSTS.includes(env.DB_HOST) };

export const sequelize = new Sequelize(env.DB_NAME, env.DB_USER, env.DB_PASSWORD, {
  host: env.DB_HOST,
  port: env.DB_PORT,
  dialect: 'mysql',
  // Every date is written and read as UTC, whatever the MySQL server's own zone is.
  timezone: '+00:00',
  logging: false,
  dialectOptions: driverOptions,
});
