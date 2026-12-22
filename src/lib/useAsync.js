import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Run an async loader and track {data, error, loading}.
 * `pollMs` re-runs it quietly in the background (paused while the tab is hidden).
 */
export function useAsync(loader, deps = [], { pollMs } = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const run = useCallback((quiet = false) => {
    if (!quiet) setState(s => ({ ...s, loading: true, error: null }));
    return Promise.resolve()
      .then(() => loaderRef.current())
      .then(data => { setState({ data, error: null, loading: false }); return data; })
      .catch(error => {
        if (error && error.name === 'AbortError') return undefined;
        // A failed background refresh keeps showing the last good data.
        setState(s => (quiet && s.data ? s : { data: s.data, error, loading: false }));
        return undefined;
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    run();
    if (!pollMs) return undefined;
    const id = setInterval(() => { if (!document.hidden) run(true); }, pollMs);
    return () => clearInterval(id);
  }, [run, pollMs]);

  const setData = useCallback(update =>
    setState(s => ({ ...s, data: typeof update === 'function' ? update(s.data) : update })), []);

  return { ...state, reload: run, setData };
}
