// Creates server/.env on the first run so that setup works without manual steps.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const serverRoot = path.resolve(import.meta.dirname, '..');
const envPath = path.join(serverRoot, '.env');

if (fs.existsSync(envPath)) {
  console.log('Using the existing server/.env');
} else {
  const example = fs.readFileSync(path.join(serverRoot, '.env.example'), 'utf8');
  const secret = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(envPath, example.replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${secret}`));
  console.log('Created server/.env from .env.example with a random JWT_SECRET');
}
