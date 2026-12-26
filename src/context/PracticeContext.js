import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { countTodayAttempts, getChildAttempts, saveChildAttempt } from '../utils/practiceLog';
import { generatePersonalisedWorksheets } from '../analysis/worksheetGenerator';

/**
 * PracticeContext
 *
 * Manages persisted handwriting attempts strictly scoped to the currently
 * signed-in child's profile ID so records are never mixed across children.
 */

const PracticeContext = createContext(null);

export function PracticeProvider({ children }) {
  const { user } = useAuth();
  const childId = user?.id || null;

  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!childId) {
      setAttempts([]);
      return;
    }
    setLoading(true);
    try {
      const saved = await getChildAttempts(childId);
      setAttempts(saved);
    } finally {
      setLoading(false);
    }
  }, [childId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const recordAttempt = useCallback(
    async (attempt) => {
      if (!childId || !attempt) return false;
      const scopedAttempt = {
        ...attempt,
        childId,
      };
      const ok = await saveChildAttempt(childId, scopedAttempt);
      if (ok) {
        setAttempts((prev) => [scopedAttempt, ...prev].slice(0, 200));
      }
      return ok;
    },
    [childId]
  );

  const todayCount = useMemo(() => countTodayAttempts(attempts), [attempts]);

  const worksheets = useMemo(
    () => generatePersonalisedWorksheets(attempts),
    [attempts]
  );

  const value = useMemo(
    () => ({
      attempts,
      todayCount,
      worksheets,
      loading,
      refresh,
      recordAttempt,
    }),
    [attempts, todayCount, worksheets, loading, refresh, recordAttempt]
  );

  return (
    <PracticeContext.Provider value={value}>{children}</PracticeContext.Provider>
  );
}

export function usePractice() {
  const ctx = useContext(PracticeContext);
  if (!ctx) {
    throw new Error('usePractice must be used inside a PracticeProvider.');
  }
  return ctx;
}
