import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { ChevronRight, Trophy } from 'lucide-react-native';
import { useAuth } from '../../auth/AuthContext';
import { ApiError } from '../../api/types';
import type { ChallengeSummary } from '../../api/engagementApi';
import { getChallenges } from '../../api/engagementApi';
import { PressableScale } from '../../components/interaction';
import { AmbientBackdrop, ScreenContent, SurfaceCard } from '../../components/layout';
import { AppText, Button } from '../../components/ui';
import { copy } from '../../config/copy';
import { formatYmdRange } from '../../lib/formatDisplayDate';
import type { EngageStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme';

type Nav = NativeStackNavigationProp<EngageStackParamList, 'Challenges'>;

export function ChallengesListScreen({ navigation }: { navigation: Nav }) {
  const theme = useTheme();
  const { token } = useAuth();
  const [list, setList] = useState<ChallengeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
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
        const r = await getChallenges(token);
        setList(r.challenges);
      } catch (e) {
        setError(e instanceof ApiError ? e.message : copy.engagement.challengesLoadError);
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
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
            <Button variant="primary" size="sm" onPress={() => navigation.navigate('CreateChallenge')}>
              {copy.nav.createChallengeTitle}
            </Button>
          </View>

          {loading && list.length === 0 ? (
            <ActivityIndicator size="large" color={theme.colors.primary} />
          ) : null}
          {error ? (
            <AppText variant="bodySmall" color="danger">
              {error}
            </AppText>
          ) : null}

          {!loading && list.length === 0 && !error ? (
            <SurfaceCard variant="inset">
              <AppText variant="bodySmall" color="muted">
                {copy.engagement.challengesEmpty}
              </AppText>
            </SurfaceCard>
          ) : null}

          {list.map(c => (
            <View key={c.id}>
              <PressableScale pressedScale={0.99} onPress={() => navigation.navigate('ChallengeDetail', { challengeId: c.id })}>
                <SurfaceCard variant="elevated" style={{ paddingVertical: theme.spacing.md }}>
                  <View style={styles.rowInner}>
                    <Trophy size={22} color={theme.colors.accent} strokeWidth={2.2} />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <AppText variant="body" style={{ fontWeight: '600' }}>
                        {c.title}
                      </AppText>
                      <AppText variant="caption" color="muted">
                        {formatYmdRange(c.start_date, c.end_date)}
                      </AppText>
                      <AppText variant="caption" color="secondary">
                        {copy.engagement.challengeParticipants(c.participants_count)}
                      </AppText>
                    </View>
                    <ChevronRight size={20} color={theme.colors.textMuted} />
                  </View>
                </SurfaceCard>
              </PressableScale>
            </View>
          ))}
        </ScreenContent>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
