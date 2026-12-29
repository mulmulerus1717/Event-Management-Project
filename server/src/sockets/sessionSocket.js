import { Server } from 'socket.io';
import { SESSION_REPLACED } from '../modules/auth/auth.service.js';
import { AppError } from '../utils/AppError.js';

const roomOf = (sessionId) => `session:${sessionId}`;

export function attachSessionSocket(httpServer, { authService, sessionEvents, clientOrigin }) {
  const io = new Server(httpServer, { cors: { origin: clientOrigin } });

  io.use(async (socket, next) => {
    try {
      const { sessionId } = await authService.verifySession(socket.handshake.auth.token);
      socket.data.sessionId = sessionId;
      next();
    } catch (error) {
      next(toConnectError(error));
    }
  });

  io.on('connection', (socket) => socket.join(roomOf(socket.data.sessionId)));

  // Observer: the auth service announces the change and does not know sockets exist.
  sessionEvents.on(SESSION_REPLACED, ({ sessionId, browserName, message }) => {
    const oldSockets = io.in(roomOf(sessionId));
    oldSockets.emit(SESSION_REPLACED, { browserName, message });
    oldSockets.disconnectSockets();
  });

  return io;
}

/** Socket.IO sends only "message" and "data" of this error to the client. */
function toConnectError(error) {
  if (!(error instanceof AppError)) console.error(error);
  const { code, message } =
    error instanceof AppError
      ? error
      : { code: 'INTERNAL_ERROR', message: 'Something went wrong. Please try again.' };
  return Object.assign(new Error(message), { data: { code } });
}
