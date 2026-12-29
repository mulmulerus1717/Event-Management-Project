import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { SESSION_ERROR_CODES } from '../api/request.js';

/** Listens for "your account was logged in elsewhere" while there is a token. */
export function useSessionSocket(token, onSessionLost) {
  useEffect(() => {
    if (!token) return undefined;
    const socket = io({ auth: { token } });

    socket.on('session:replaced', ({ message }) => onSessionLost(message, token));
    // The login may have happened while this browser was offline or asleep.
    socket.on('connect_error', (error) => {
      if (SESSION_ERROR_CODES.includes(error.data?.code)) onSessionLost(error.message, token);
    });

    return () => socket.disconnect();
  }, [token, onSessionLost]);
}
