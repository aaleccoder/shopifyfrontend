import { useEffect, useState } from 'react';
import { useFetcher } from '@remix-run/react';

export interface Collection {
  id: string;
  title: string;
  handle: string;
}

/**
 * Hook to fetch all collections for filtering products
 * Uses the fetcher API to avoid navigation
 */
export function useCollections() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  const fetcher = useFetcher();
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Use fetcher to load collections without causing navigation
        fetcher.load('/api/collections');
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch collections'));
        setLoading(false);
      }
    };
    
    fetchData();
  }, [fetcher]);
  
  useEffect(() => {
    if (fetcher.data && fetcher.state === 'idle') {
      setCollections(fetcher.data.collections || []);
      setLoading(false);
      setError(null);
    } else if (fetcher.data && fetcher.data.error) {
      setError(new Error(fetcher.data.error));
      setLoading(false);
    }
  }, [fetcher.data, fetcher.state]);

  return { collections, loading, error };
}