import { useCallback, useEffect, useState } from 'react';

/**
 * Runs an async loader and tracks its result. "load" must be stable (useCallback or a
 * module function), because a new function means "load again".
 */
export function useLoad(load) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState({});

  useEffect(() => {
    let isCurrent = true;
    const finish = (values) => {
      // Ignore a slow answer to an older request.
      if (isCurrent) setResult({ ...values, load, version });
    };
    load().then(
      (response) => finish({ response }),
      (error) => finish({ error }),
    );
    return () => {
      isCurrent = false;
    };
  }, [load, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);
  const loading = result.load !== load || result.version !== version;

  return { response: result.response, error: result.error, loading, reload };
}
