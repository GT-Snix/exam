/* ========================================
   useISSPipeline Hook
   Manages ISS polling loop with auto-retry
   ======================================== */

import { useEffect, useRef } from 'react';
import { useStore } from '../store/store';
import { fetchISSPosition, processISSPosition } from '../pipelines/issPipeline';

const POLL_INTERVAL = 5000; // 5 seconds

export function useISSPipeline() {
  const { state, actions } = useStore();
  const storeRef = useRef(state.iss);
  const intervalRef = useRef(null);

  // Keep storeRef in sync
  useEffect(() => {
    storeRef.current = state.iss;
  }, [state.iss]);

  useEffect(() => {
    let isMounted = true;

    async function poll() {
      try {
        const position = await fetchISSPosition();
        if (!isMounted) return;

        const updated = processISSPosition(position, storeRef.current);
        actions.updateISS(updated);
      } catch (err) {
        if (!isMounted) return;
        console.error('[ISS Pipeline]', err.message);
        // Keep last state — don't overwrite on error
        actions.issError(err.message);
      }
    }

    // Initial fetch
    poll();

    // Start polling
    intervalRef.current = setInterval(poll, POLL_INTERVAL);

    return () => {
      isMounted = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [actions]);
}
