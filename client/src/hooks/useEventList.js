import { useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { useLoad } from './useLoad.js';

/** One page of the admin table. Page and status live in the URL, so refresh and Back keep them. */
export function useEventList(fetchPage, statuses) {
  const [params, setParams] = useSearchParams();
  const page = readPage(params.get('page'));
  const status = statuses.includes(params.get('status')) ? params.get('status') : statuses[0];

  const load = useCallback(() => fetchPage({ page, status }), [fetchPage, page, status]);
  const { response, error, loading, reload } = useLoad(load);

  // Deleting the last event of the last page leaves this page empty: go to the new last one.
  const lastPage = Math.max(1, response?.meta.totalPages ?? 1);
  const isPastEnd = !loading && !error && page > lastPage;
  useEffect(() => {
    if (!isPastEnd) return;
    setParams((current) => withValue(current, 'page', lastPage), { replace: true });
  }, [isPastEnd, lastPage, setParams]);

  return {
    events: response?.data,
    page,
    lastPage,
    total: response?.meta.total,
    status,
    error,
    loading: loading || isPastEnd,
    reload,
    setPage: (next) => setParams((current) => withValue(current, 'page', next)),
    // A new filter starts at page 1.
    setStatus: (next) => setParams({ status: next }),
  };
}

function readPage(text) {
  const page = Number(text);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

function withValue(params, key, value) {
  const next = new URLSearchParams(params);
  next.set(key, value);
  return next;
}
