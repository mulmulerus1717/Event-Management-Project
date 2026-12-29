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

export const EVENT_STATUSES = ['all', 'published', 'unpublished', 'deleted'];
export const ADMIN_PAGE_SIZE = 10;

export const getAdminEvents = ({ page, status }) =>
  request('GET', `/admin/events?page=${page}&limit=${ADMIN_PAGE_SIZE}&status=${status}`);

/** { all: 34, published: 30, ... }. Every list answer has its total, so one row is enough. */
export async function getEventCounts() {
  const totals = await Promise.all(
    EVENT_STATUSES.map(async (status) => {
      const { meta } = await request('GET', `/admin/events?limit=1&status=${status}`);
      return [status, meta.total];
    }),
  );
  return Object.fromEntries(totals);
}
export const deleteEventAsAdmin = (id, mode) =>
  request('DELETE', `/admin/events/${id}?mode=${mode}`);
