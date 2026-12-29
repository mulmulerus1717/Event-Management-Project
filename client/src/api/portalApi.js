import { request } from './request.js';

export const login = (credentials) => request('POST', '/auth/login', { json: credentials });
export const logout = () => request('POST', '/auth/logout');
export const getMe = () => request('GET', '/auth/me');

export const getCategories = () => request('GET', '/categories');
export const createCategory = (category) =>
  request('POST', '/admin/categories', { json: category });

/** The 12 events that follow "after" ("<publishAtUtc>_<id>"), or the newest 12. */
export const getEventsAfter = (after) =>
  request('GET', `/events?limit=12${after ? `&after=${encodeURIComponent(after)}` : ''}`);
export const createEvent = (form) => request('POST', '/events', { form });
export const deleteOwnEvent = (id) => request('DELETE', `/events/${id}`);

export const getAdminEvents = ({ page, status }) =>
  request('GET', `/admin/events?page=${page}&limit=10&status=${status}`);
export const deleteEventAsAdmin = (id, mode) =>
  request('DELETE', `/admin/events/${id}?mode=${mode}`);
