/* ========================================
   useNewsPipeline Hook
   Fetches space news with cache
   ======================================== */

import { useEffect } from 'react';
import { useStore } from '../store/store';
import { fetchNews } from '../pipelines/newsPipeline';

export function useNewsPipeline() {
  const { actions } = useStore();

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const result = await fetchNews();
        if (!isMounted) return;
        actions.updateNews(result);
      } catch (err) {
        if (!isMounted) return;
        console.error('[News Pipeline]', err.message);
        actions.newsError(err.message);
      }
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [actions]);
}
