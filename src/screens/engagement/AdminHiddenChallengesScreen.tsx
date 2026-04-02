import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import { ApiError } from '../../api/types';
import type { AdminHiddenChallengeRow } from '../../api/engagementApi';
import { getAdminHiddenChallenges, postAdminUnhideChallenge } from '../../api/engagementApi';
import { AmbientBackdrop, ScreenContent, SurfaceCard } from '../../components/layout';
import { AppText, Button } from '../../components/ui';
import { copy } from '../../config/copy';
import { formatIsoDateTime } from '../../lib/formatDisplayDate';
import type { SettingsStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme';

type Nav = NativeStackNavigationProp<SettingsStackParamList, 'AdminHiddenChallenges'>;

export function AdminHiddenChallengesScreen({ navigation: _navigation }: { navigation: Nav }) {
  const theme = useTheme();
  const { token } = useAuth();
  const [rows, setRows] = useState<AdminHiddenChallengeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const hasLoadedOnce = useRef(false);

  useEffect(() => {
    hasLoadedOnce.current = false;
  }, [token]);

  const load = useCallback(
    async (mode: 'initial' | 'silent' | 'pull') => {
      if (!token) return;
      setError(null);
      if (mode === 'initial' && !hasLoadedOnce.current) {
        setLoading(true);
      }
      if (mode === 'pull') {
        setRefreshing(true);
      }
      try {
        const d = await getAdminHiddenChallenges(token);
        setRows(d.challenges);
      } catch (e) {
        setError(e instanceof ApiError ? e.message : copy.engagement.adminHiddenLoadError);
      } finally {
        hasLoadedOnce.current = true;
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token],
  );

  useFocusEffect(
    useCallback(() => {
      void load(hasLoadedOnce.current ? 'silent' : 'initial');
    }, [load]),
  );

  const onRefresh = useCallback(() => {
    void load('pull');
  }, [load]);

  const unhide = useCallback(
    async (challengeId: number) => {
      if (!token) return;
      setBusyId(challengeId);
      setError(null);
      try {
        await postAdminUnhideChallenge(token, challengeId);
        setRows(prev => prev.filter(r => r.id !== challengeId));
      } catch (e) {
        setError(e instanceof ApiError ? e.message : copy.engagement.adminUnhideError);
      } finally {
        setBusyId(null);
      }
    },
    [token],
  );

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AmbientBackdrop />
      <ScrollView
        style={styles.flex}
        contentContainerStyle={{ paddingBottom: theme.spacing.xxxl }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
            title={copy.engagement.pullToRefresh}
            titleColor={theme.colors.textMuted}
          />
        }>
        <ScreenContent style={{ gap: theme.spacing.lg, paddingTop: theme.spacing.md }}>
          {loading && rows.length === 0 ? (
            <AppText variant="bodySmall" color="muted">
              {copy.engagement.challengeLoading}
            </AppText>
          ) : null}
          {error ? (
            <AppText variant="bodySmall" color="danger">
              {error}
            </AppText>
          ) : null}
          {!loading && rows.length === 0 && !error ? (
            <AppText variant="bodySmall" color="muted">
              {copy.engagement.adminHiddenEmpty}
            </AppText>
          ) : null}
          {rows.map(r => (
            <SurfaceCard key={r.id} variant="elevated" style={{ gap: theme.spacing.sm }}>
              <AppText variant="body" style={{ fontWeight: '600' }}>
                {r.title}
              </AppText>
              <AppText variant="caption" color="muted">
                {copy.engagement.adminHiddenReports(r.reports_count)} · {formatIsoDateTime(r.updated_at)}
              </AppText>
              <Button
                variant="primary"
                size="sm"
                loading={busyId === r.id}
                disabled={busyId !== null}
                onPress={() => void unhide(r.id)}>
                {copy.engagement.adminUnhide}
              </Button>
            </SurfaceCard>
          ))}
        </ScreenContent>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
