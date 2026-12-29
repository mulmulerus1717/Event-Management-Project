// Manual check of the single-login rule. Start the app first, then: npm run check:login
import { io } from 'socket.io-client';
import { env } from '../src/config/env.js';

const SERVER_URL = `http://localhost:${env.PORT}`;
const USER = { username: 'asha', password: 'User@123' };
const WAIT_MS = 5000;

const USER_AGENTS = {
  Safari:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
  Chrome:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
};

async function request(method, path, { token, browser, body } = {}) {
  const response = await fetch(`${SERVER_URL}/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(browser && { 'User-Agent': USER_AGENTS[browser] }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  return { status: response.status, ...(await response.json()) };
}

async function login(browser) {
  const result = await request('POST', '/auth/login', { browser, body: USER });
  if (!result.success) throw new Error(`${browser} could not log in: ${result.message}`);
  return result.data.token;
}

/** Resolves with the first of the given events, or fails after WAIT_MS. */
function waitFor(socket, ...events) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`No "${events.join('" or "')}" within ${WAIT_MS} ms`)),
      WAIT_MS,
    );
    for (const event of events) {
      socket.once(event, (payload) => {
        clearTimeout(timer);
        resolve({ event, payload });
      });
    }
  });
}

function openSocket(token) {
  return io(SERVER_URL, { auth: { token }, forceNew: true, reconnection: false });
}

function check(label, passed, detail) {
  console.log(`  ${passed ? 'PASS' : 'FAIL'}  ${label}: ${detail}`);
  if (!passed) process.exitCode = 1;
}

async function run(first, second) {
  console.log(`\n${first} logs in, then ${second} logs in`);

  const oldToken = await login(first);
  const oldSocket = openSocket(oldToken);
  const connection = await waitFor(oldSocket, 'connect', 'connect_error');
  check(`${first} socket`, connection.event === 'connect', connection.event);

  const replaced = waitFor(oldSocket, 'session:replaced');
  const disconnected = waitFor(oldSocket, 'disconnect');
  const newToken = await login(second);

  const { payload } = await replaced;
  check(`${first} receives`, payload.message.includes(`(${second})`), payload.message);
  check(`${first} socket closed`, true, (await disconnected).payload);

  const oldMe = await request('GET', '/auth/me', { token: oldToken });
  check(`${first} calls the API`, oldMe.code === 'SESSION_REPLACED', `${oldMe.status} ${oldMe.code}`);

  const retry = await waitFor(openSocket(oldToken), 'connect', 'connect_error');
  const refusal = retry.payload?.data?.code ?? 'connected';
  check(`${first} reconnects its socket`, refusal === 'SESSION_REPLACED', refusal);

  await request('POST', '/auth/logout', { token: oldToken });
  const newMe = await request('GET', '/auth/me', { token: newToken });
  check(`${second} after ${first} tries to log out`, newMe.status === 200, `${newMe.status}, still logged in`);
}

try {
  await run('Safari', 'Chrome');
  await run('Chrome', 'Safari');
  console.log(process.exitCode ? '\nSome checks failed.' : '\nAll checks passed.');
} catch (error) {
  const notRunning = error.cause?.code === 'ECONNREFUSED';
  console.error(notRunning ? `\nNo server at ${SERVER_URL}. Run "npm run dev" first.` : `\n${error.message}`);
  process.exitCode = 1;
}
