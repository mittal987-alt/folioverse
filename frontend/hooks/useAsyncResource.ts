"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { extractApiErrorMessage } from "@/utils/api-error";

export interface UseAsyncResourceResult<T> {
  data: T | null;
  setData: React.Dispatch<React.SetStateAction<T | null>>;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

/**
 * Manages async fetch lifecycle (data, loading, error, reload) cleanly
 * so UI components stay decoupled from repetitive effect boilerplate.
 */
export function useAsyncResource<T>(
  fetcher: () => Promise<T>,
  errorFallback = "Failed to load data.",
): UseAsyncResourceResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcherRef.current();
      setData(result);
    } catch (err) {
      setError(extractApiErrorMessage(err, errorFallback));
    } finally {
      setLoading(false);
    }
  }, [errorFallback]);

  useEffect(() => {
    let active = true;
    fetcherRef
      .current()
      .then((result) => {
        if (active) {
          setData(result);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(extractApiErrorMessage(err, errorFallback));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [errorFallback]);

  return { data, setData, loading, error, reload };
}
