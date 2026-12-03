import { useEffect, useRef, useState } from 'react';
import { useFetcher } from 'react-router';
import type { Notice } from '../types';

// All admin dialogs share one fetcher key, so AdminLayout can show a Toast for the result
// even when the button that sent it has already disappeared from the page.
export const ADMIN_FETCHER_KEY = 'admin-action';

// Custom hook: posts to the current route action without page navigation.
// Calls onSuccess when the request succeeds; otherwise keeps the error message.
export function useActionFetcher(onSuccess: () => void) {
  const fetcher = useFetcher<Notice>({ key: ADMIN_FETCHER_KEY });
  const [waiting, setWaiting] = useState(false); // true from "confirm" until the response arrives
  const [error, setError] = useState('');
  const previousResult = useRef<Notice | undefined>(undefined); // response that was there before sending

  useEffect(() => {
    // Right after sending, fetcher.data still holds the previous response, so wait for a new one
    if (!waiting || fetcher.state !== 'idle' || fetcher.data === previousResult.current) return;
    setWaiting(false);
    if (fetcher.data?.ok) onSuccess();
    else setError(fetcher.data?.message ?? '');
  }, [waiting, fetcher.state, fetcher.data, onSuccess]);

  function send(form: FormData | Record<string, string>) {
    previousResult.current = fetcher.data;
    setError('');
    setWaiting(true);
    void fetcher.submit(form, { method: 'post' });
  }

  return { send, busy: waiting, error, clearError: () => setError('') };
}
