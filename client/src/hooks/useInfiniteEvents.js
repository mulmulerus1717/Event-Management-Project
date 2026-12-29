import { useCallback, useEffect, useRef, useState } from 'react';
import { getEventsAfter } from '../api/portalApi.js';

/**
 * Loads the published events in batches. Each request asks for "the events after the last
 * one I got" instead of a page number, so events that are deleted or published meanwhile
 * cannot make the list repeat or skip anything.
 *
 * status: 'loading' | 'ready' (more to load) | 'done' | 'error'
 */
export function useInfiniteEvents() {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  // Refs change immediately. State would let a second call start before the next render.
  const isLoading = useRef(false);
  const lastPosition = useRef(null);

  const loadMore = useCallback(async () => {
    if (isLoading.current) return;
    isLoading.current = true;
    setStatus('loading');
    try {
      const { data, meta } = await getEventsAfter(lastPosition.current);
      const last = data.at(-1);
      if (last) lastPosition.current = `${last.publishAtUtc}_${last.id}`;
      setEvents((current) => [...current, ...data]);
      // "total" counts this batch and everything after it.
      setStatus(meta.total > data.length ? 'ready' : 'done');
    } catch (loadError) {
      setError(loadError);
      setStatus('error');
    } finally {
      isLoading.current = false;
    }
  }, []);

  useEffect(() => {
    loadMore();
  }, [loadMore]);

  const removeEvent = useCallback((id) => {
    setEvents((current) => current.filter((event) => event.id !== id));
  }, []);

  return { events, status, error, loadMore, removeEvent };
}
