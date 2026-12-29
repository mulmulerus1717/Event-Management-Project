// Creates the database if needed, then recreates this app's tables and seeds them.
import mysql from 'mysql2/promise';
import { driverOptions, sequelize } from '../src/config/database.js';
import { describeConnectionError } from '../src/config/describeConnectionError.js';
import { env } from '../src/config/env.js';
import { Category, Event, EventMedia, User } from '../src/models/index.js';
import { seed } from './seed.js';

// Parents first, so foreign keys can be created. Dropping uses the reverse order.
const MODELS = [User, Category, Event, EventMedia];
const TABLE_NAMES = MODELS.map((model) => model.tableName);

async function createDatabase() {
  const connection = await mysql.createConnection({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    ...driverOptions,
  });
  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${env.DB_NAME}\` CHARACTER SET utf8mb4`,
    );
  } finally {
    await connection.end();
  }
}

/** Table names like "users" are common, so make sure they are ours before dropping them. */
async function assertTablesAreOurs() {
  const queryInterface = sequelize.getQueryInterface();
  const existing = await queryInterface.showAllTables();
  const ours = existing.filter((name) => TABLE_NAMES.includes(name));
  if (ours.length === 0) return;

  const userColumns = ours.includes(User.tableName)
    ? await queryInterface.describeTable(User.tableName)
    : {};
  if (!userColumns.currentSessionId) {
    throw new Error(
      `Database "${env.DB_NAME}" has tables from another application (${ours.join(', ')}). ` +
        'Nothing was changed. Set DB_NAME in server/.env to a different name.',
    );
  }
}

async function recreateTables() {
  for (const model of MODELS.toReversed()) await model.drop();
  for (const model of MODELS) await model.sync();
}

try {
  await createDatabase();
  await assertTablesAreOurs();

  console.warn(`\nWARNING: resetting database "${env.DB_NAME}" on ${env.DB_HOST}:${env.DB_PORT}.`);
  console.warn(`All data in these tables will be replaced: ${TABLE_NAMES.join(', ')}.`);
  console.warn('Other tables are not touched.\n');

  await recreateTables();
  await seed();

  console.log('Setup complete. Start the app with: npm run dev');
  console.log('Demo logins: admin / Admin@123, asha / User@123, john / User@123');
} catch (error) {
  console.error(describeConnectionError(error, env) ?? `\nSetup failed: ${error.message}\n`);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
