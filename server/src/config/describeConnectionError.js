const HINTS = {
  ECONNREFUSED:
    'Nothing is listening there. Start MySQL, then check DB_HOST and DB_PORT (Docker: 3307, local MySQL: usually 3306).',
  ETIMEDOUT: 'The server did not answer. Check DB_HOST and DB_PORT.',
  ENOTFOUND: 'That host name does not exist. Check DB_HOST.',
  PROTOCOL_CONNECTION_LOST:
    'The server closed the connection. If MySQL has just started, wait a few seconds. Otherwise check DB_PORT.',
  ER_ACCESS_DENIED_ERROR: 'MySQL rejected the login. Check DB_USER and DB_PASSWORD.',
  ER_DBACCESS_DENIED_ERROR:
    'This user may not use that database. Check DB_NAME, or use a DB_USER with rights on it.',
  ER_BAD_DB_ERROR: 'The database does not exist. Check DB_NAME, or run "npm run setup".',
};

/** Returns a readable message for connection problems, or null for any other error. */
export function describeConnectionError(error, env) {
  // Sequelize wraps the mysql2 error, which holds the code, in "original".
  const code = error.original?.code ?? error.code;
  const hint = HINTS[code];
  if (!hint) return null;

  return [
    '',
    `Cannot connect to MySQL at ${env.DB_HOST}:${env.DB_PORT} as "${env.DB_USER}" (database "${env.DB_NAME}").`,
    hint,
    'Edit these values in server/.env and try again.',
    '',
  ].join('\n');
}
