import { browserTimezone } from '../utils/time.js';
import { tokenStorage } from './tokenStorage.js';

export const SESSION_ERROR_CODES = [
  'TOKEN_MISSING',
  'TOKEN_INVALID',
  'SESSION_ENDED',
  'SESSION_REPLACED',
];

export class ApiError extends Error {
  constructor(code, message, errors = {}) {
    super(message);
    this.code = code;
    this.errors = errors;
  }
}

let notifySessionLost = () => {};

/** AuthContext registers here, so any failed call can end the session in the UI. */
export function setSessionLostHandler(handler) {
  notifySessionLost = handler;
}

/** Sends JSON, or a multipart form when "form" is given. Returns { data, meta }. */
export async function request(method, path, { json, form } = {}) {
  const token = tokenStorage.get();
  const headers = { 'X-Timezone': browserTimezone };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers['Content-Type'] = 'application/json';

  let result;
  try {
    const response = await fetch(`/api${path}`, {
      method,
      headers,
      body: json ? JSON.stringify(json) : form,
    });
    result = await response.json();
  } catch {
    // No connection, or an answer that is not from our API (e.g. the proxy's error page).
    throw new ApiError('SERVER_UNREACHABLE', 'Cannot reach the server. Please try again.');
  }

  if (result.success) return result;
  if (SESSION_ERROR_CODES.includes(result.code)) notifySessionLost(result.message, token);
  throw new ApiError(result.code, result.message, result.errors);
}
