// The whole path (HTTP, socket, MySQL) with a temporary user. MySQL must be running.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { once } from 'node:events';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';
import bcrypt from 'bcryptjs';
import { io as connect } from 'socket.io-client';
import { createApp } from '../src/app.js';
import { sequelize } from '../src/config/database.js';
import { createContainer } from '../src/container.js';
import { User } from '../src/models/index.js';
import { attachSessionSocket } from '../src/sockets/sessionSocket.js';

const CHROME = 'Mozilla/5.0 AppleWebKit/537.36 Chrome/140.0.0.0 Safari/537.36';
const PASSWORD = 'Test@123';

describe('auth flow', { timeout: 20_000 }, () => {
  const username = `test-${crypto.randomUUID().slice(0, 8)}`;
  const sockets = [];
  let io;
  let url;
  let user;

  before(async () => {
    const passwordHash = await bcrypt.hash(PASSWORD, 4);
    user = await User.create({ name: 'Test', username, passwordHash });

    const container = createContainer();
    const server = http.createServer(createApp(container));
    io = attachSessionSocket(server, container);
    server.listen(0);
    await once(server, 'listening');
    url = `http://localhost:${server.address().port}`;
  });

  after(async () => {
    sockets.forEach((socket) => socket.close());
    await io?.close();
    await user?.destroy();
    await sequelize.close();
  });

  const post = (path, { body, token, userAgent = CHROME } = {}) =>
    fetch(`${url}/api${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': userAgent,
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body ?? {}),
    });

  const login = async () => {
    const response = await post('/auth/login', { body: { username, password: PASSWORD } });
    assert.equal(response.status, 200);
    return (await response.json()).data.token;
  };

  const getMe = (token) =>
    fetch(`${url}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } });

  const openSocket = (token) => {
    const socket = connect(url, { auth: { token }, forceNew: true, reconnection: false });
    sockets.push(socket);
    return socket;
  };

  it('tells the old socket which browser replaced it, then disconnects it', async () => {
    const socket = openSocket(await login());
    await once(socket, 'connect');

    const replaced = once(socket, 'session:replaced');
    const disconnected = once(socket, 'disconnect');
    await login();

    const [payload] = await replaced;
    assert.equal(payload.browserName, 'Chrome');
    await disconnected;
  });

  it('refuses sockets with a missing, invalid or replaced token', async () => {
    const replacedToken = await login();
    await login();

    const cases = [
      [undefined, 'TOKEN_MISSING'],
      ['not-a-token', 'TOKEN_INVALID'],
      [replacedToken, 'SESSION_REPLACED'],
    ];
    for (const [token, code] of cases) {
      const [error] = await once(openSocket(token), 'connect_error');
      assert.equal(error.data.code, code);
    }
  });

  it('does not log out the new session when the old one logs out', async () => {
    const oldToken = await login();
    const { currentSessionId: oldSessionId } = await user.reload();
    const newToken = await login();

    const response = await post('/auth/logout', { token: oldToken });
    assert.equal(response.status, 401);
    // Also skip the middleware: this is a logout that was already past it during the login.
    await createContainer().authService.logout(user.id, oldSessionId);

    assert.equal((await getMe(newToken)).status, 200);
  });

  it('ends the current session on logout', async () => {
    const token = await login();
    assert.equal((await post('/auth/logout', { token })).status, 200);
    assert.equal((await (await getMe(token)).json()).code, 'SESSION_ENDED');
  });

  // Last, because it blocks this username.
  it('blocks after 5 failures, and does not count successful logins', async () => {
    for (let i = 0; i < 6; i++) await login();

    const wrong = { body: { username, password: 'wrong' } };
    for (let i = 0; i < 5; i++) {
      assert.equal((await post('/auth/login', wrong)).status, 401);
    }

    const blocked = await post('/auth/login', wrong);
    assert.equal(blocked.status, 429);
    assert.ok(Number(blocked.headers.get('Retry-After')) > 0);
    assert.equal((await blocked.json()).code, 'TOO_MANY_ATTEMPTS');
  });
});
