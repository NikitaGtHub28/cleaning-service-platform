import { useEffect, useRef, useState } from 'react';

const loading = { data: null, error: '', loading: true };

export function useData(load) {
  const [result, setResult] = useState({ load, ...loading });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setResult((current) =>
      current.load === load ? { ...current, error: '', loading: true } : { load, ...loading },
    );
    load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ load, data, error: '', loading: false });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({ load, data: null, error: error.message, loading: false });
        }
      });
    return () => controller.abort();
  }, [load, version]);

  return {
    ...(result.load === load ? result : loading),
    reload: () => setVersion((current) => current + 1),
  };
}

export function useAction() {
  const active = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function run(action, onSuccess) {
    if (active.current) return;
    active.current = true;
    setPending(true);
    setError('');
    try {
      const result = await action();
      onSuccess(result);
    } catch (error) {
      setError(error.message);
    } finally {
      active.current = false;
      setPending(false);
    }
  }

  return { run, pending, error, clearError: () => setError('') };
}
