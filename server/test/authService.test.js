// Business rules only: a fake repository replaces MySQL.
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { beforeEach, describe, it } from 'node:test';
import bcrypt from 'bcryptjs';
import { AuthService, SESSION_REPLACED } from '../src/modules/auth/auth.service.js';

class FakeAuthRepository {
  user = {
    id: 1,
    username: 'asha',
    passwordHash: bcrypt.hashSync('secret', 4),
    currentSessionId: null,
  };

  async findByUsername(username) {
    return username === this.user.username ? this.user : null;
  }

  async findById() {
    return this.user;
  }

  async replaceSession(userId, newSessionId) {
    const oldSessionId = this.user.currentSessionId;
    this.user.currentSessionId = newSessionId;
    return oldSessionId;
  }
}

describe('AuthService single login', () => {
  let repository;
  let service;
  let announcements;

  const login = (browserName) =>
    service.login({ username: 'asha', password: 'secret', browserName });

  beforeEach(() => {
    repository = new FakeAuthRepository();
    const sessionEvents = new EventEmitter();
    announcements = [];
    sessionEvents.on(SESSION_REPLACED, (event) =>
      announcements.push({ ...event, savedSessionId: repository.user.currentSessionId }),
    );
    service = new AuthService({
      authRepository: repository,
      sessionEvents,
      jwtSecret: 'test-secret-test-secret',
      jwtExpiresIn: '1h',
    });
  });

  it('announces nothing on the first login', async () => {
    await login('Safari');
    assert.equal(announcements.length, 0);
  });

  for (const [first, second] of [['Safari', 'Chrome'], ['Chrome', 'Safari']]) {
    it(`replaces ${first} with ${second}`, async () => {
      const old = await login(first);
      const oldSessionId = repository.user.currentSessionId;
      const current = await login(second);

      await assert.rejects(service.verifySession(old.token), { code: 'SESSION_REPLACED' });
      await service.verifySession(current.token);

      assert.equal(announcements.length, 1);
      assert.equal(announcements[0].sessionId, oldSessionId);
      assert.match(announcements[0].message, new RegExp(`\\(${second}\\)\\.$`));
    });
  }

  it('saves the new session before announcing the change', async () => {
    await login('Safari');
    await login('Chrome');
    const [{ sessionId, savedSessionId }] = announcements;
    assert.notEqual(savedSessionId, sessionId);
    assert.equal(savedSessionId, repository.user.currentSessionId);
  });

  it('gives the same error for a wrong username and a wrong password', async () => {
    const getError = (username, password) =>
      service.login({ username, password }).catch(({ status, code, message }) => ({ status, code, message }));
    const wrongPassword = await getError('asha', 'wrong');
    assert.equal(wrongPassword.code, 'INVALID_CREDENTIALS');
    assert.deepEqual(await getError('nobody', 'secret'), wrongPassword);
  });

  it('never returns the password hash or session id', async () => {
    const { user } = await login('Safari');
    assert.deepEqual(Object.keys(user).sort(), ['id', 'name', 'role', 'timezone', 'username']);
  });
});
