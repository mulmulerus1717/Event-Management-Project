import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../../utils/AppError.js';
import { UNKNOWN_BROWSER } from '../../utils/browserName.js';

export const SESSION_REPLACED = 'session:replaced';

const JWT_ALGORITHM = 'HS256';
const REPLACED_MESSAGE =
  'You have been logged out because your account was logged in from another browser';

// Compared when the username is unknown, so both failures take the same time.
const UNKNOWN_USER_HASH = bcrypt.hashSync('no-such-user', 10);

export class AuthService {
  constructor({ authRepository, sessionEvents, jwtSecret, jwtExpiresIn }) {
    this.authRepository = authRepository;
    this.sessionEvents = sessionEvents;
    this.jwtSecret = jwtSecret;
    this.jwtExpiresIn = jwtExpiresIn;
  }

  async login({ username, password, browserName }) {
    const user = await this.authRepository.findByUsername(username);
    const passwordMatches = await bcrypt.compare(password, user?.passwordHash ?? UNKNOWN_USER_HASH);
    if (!user || !passwordMatches) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Incorrect username or password.');
    }

    const sessionId = crypto.randomUUID();
    // Save first, announce second: once the old browser hears about it, its token is
    // already useless and it cannot reconnect.
    const oldSessionId = await this.authRepository.replaceSession(user.id, sessionId);
    if (oldSessionId) {
      this.sessionEvents.emit(SESSION_REPLACED, {
        sessionId: oldSessionId,
        browserName,
        message: buildReplacedMessage(browserName),
      });
    }

    return { token: this.createToken(user.id, sessionId), user: toPublicUser(user) };
  }

  /** Used by both the HTTP middleware and the socket connection. */
  async verifySession(token) {
    if (!token) throw new AppError(401, 'TOKEN_MISSING', 'Please log in to continue.');

    const { userId, sessionId } = this.readToken(token);
    const user = await this.authRepository.findById(userId);
    if (!user) throw invalidToken();

    // Nobody is logged in: a logout, not a login from another browser.
    if (!user.currentSessionId) {
      throw new AppError(401, 'SESSION_ENDED', 'Your session has ended. Please log in again.');
    }
    if (user.currentSessionId !== sessionId) {
      throw new AppError(401, 'SESSION_REPLACED', buildReplacedMessage());
    }
    return { user: toPublicUser(user), sessionId };
  }

  async logout(userId, sessionId) {
    await this.authRepository.clearSession(userId, sessionId);
  }

  createToken(userId, sessionId) {
    return jwt.sign({ userId, sessionId }, this.jwtSecret, {
      algorithm: JWT_ALGORITHM,
      expiresIn: this.jwtExpiresIn,
    });
  }

  readToken(token) {
    try {
      return jwt.verify(token, this.jwtSecret, { algorithms: [JWT_ALGORITHM] });
    } catch {
      throw invalidToken();
    }
  }
}

function invalidToken() {
  return new AppError(401, 'TOKEN_INVALID', 'Your login is invalid or has expired. Please log in again.');
}

function buildReplacedMessage(browserName = UNKNOWN_BROWSER) {
  const suffix = browserName === UNKNOWN_BROWSER ? '' : ` (${browserName})`;
  return `${REPLACED_MESSAGE}${suffix}.`;
}

/** An explicit list, so passwordHash and currentSessionId can never leak. */
function toPublicUser({ id, name, username, role, timezone }) {
  return { id, name, username, role, timezone };
}
