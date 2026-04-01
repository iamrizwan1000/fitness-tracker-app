import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef, useState } from 'react';
import { ApiError } from '../api/types';
import {
  getProgressSummary,
  getToday,
  postTodayComplete,
  type GetTodayData,
  type PlanItemType,
  type ProgressSummaryData,
} from '../api/dailyLoopApi';

type LoadMode = 'initial' | 'refresh' | 'silent';

export type TodayDashboardState = {
  today: GetTodayData | null;
  summary: ProgressSummaryData | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  completing: PlanItemType | null;
  reload: () => Promise<void>;
  completeItem: (itemType: PlanItemType) => Promise<void>;
};

export function useTodayDashboard(token: string | null): TodayDashboardState {
  const [today, setToday] = useState<GetTodayData | null>(null);
  const [summary, setSummary] = useState<ProgressSummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completing, setCompleting] = useState<PlanItemType | null>(null);
  const everLoaded = useRef(false);

  const load = useCallback(async (mode: LoadMode = 'silent') => {
    if (!token) {
      everLoaded.current = false;
      setToday(null);
      setSummary(null);
      setLoading(false);
      setRefreshing(false);
      setError(null);
      return;
    }
    const first = !everLoaded.current;
    setError(null);
    if (first) {
      setLoading(true);
    } else if (mode === 'refresh') {
      setRefreshing(true);
    }
    // `silent` (focus refetch): do not toggle RefreshControl — iOS scrolls up when refreshing becomes true.
    try {
      const [t, s] = await Promise.all([getToday(token), getProgressSummary(token)]);
      setToday(t);
      setSummary(s);
      everLoaded.current = true;
    } catch (e) {
      const msg =
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Unknown error';
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      void load(!everLoaded.current ? 'initial' : 'silent');
    }, [load]),
  );

  const completeItem = useCallback(
    async (itemType: PlanItemType) => {
      if (!token) return;
      setCompleting(itemType);
      setError(null);
      try {
        const result = await postTodayComplete(token, { item_type: itemType });
        setToday(prev =>
          prev
            ? {
                ...prev,
                completion: result.completion,
              }
            : null,
        );
        const s = await getProgressSummary(token);
        setSummary(s);
      } catch (e) {
        const msg =
          e instanceof ApiError
            ? e.message
            : e instanceof Error
              ? e.message
              : 'Unknown error';
        setError(msg);
      } finally {
        setCompleting(null);
      }
    },
    [token],
  );

  const reload = useCallback(() => load('refresh'), [load]);

  return {
    today,
    summary,
    loading,
    refreshing,
    error,
    completing,
    reload,
    completeItem,
  };
}
