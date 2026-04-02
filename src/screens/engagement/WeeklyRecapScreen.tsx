import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Share, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuth } from '../../auth/AuthContext';
import { ApiError } from '../../api/types';
import type { ShareCardTypeInfo, WeeklyRecapData } from '../../api/engagementApi';
import { getShareCardTypes, getWeeklyRecap } from '../../api/engagementApi';
import { AmbientBackdrop, ScreenContent, SurfaceCard } from '../../components/layout';
import { AppText, Button } from '../../components/ui';
import { copy } from '../../config/copy';
import { formatShortDisplayDate } from '../../lib/formatDisplayDate';
import { humanizePascalCaseId, humanizeSnakeCaseKey } from '../../lib/humanizeApiLabel';
import type { EngageStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme';

type Nav = NativeStackNavigationProp<EngageStackParamList, 'WeeklyRecap'>;

export function WeeklyRecapScreen(_props: { navigation: Nav }) {
  const theme = useTheme();
  const { token } = useAuth();
  const [data, setData] = useState<WeeklyRecapData | null>(null);
  const [shareTypes, setShareTypes] = useState<ShareCardTypeInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setError(null);
    try {
      const [r, typesEnvelope] = await Promise.all([
        getWeeklyRecap(token),
        getShareCardTypes(token).catch(() => ({ types: [] as ShareCardTypeInfo[] })),
      ]);
      setData(r);
      setShareTypes(typesEnvelope.types);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : copy.engagement.recapLoadError;
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  const onShare = useCallback(async () => {
    if (!data) return;
    const p = data.share_card.payload;
    try {
      await Share.share({
        message: `${data.headline}\n${p.week_label}\n${copy.home.consistencyValue(p.consistency_score)} · ${copy.engagement.recapStreak(p.current_streak_days)}`,
      });
    } catch {
      /* user dismissed */
    }
  }, [data]);

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AmbientBackdrop />
      <ScrollView
        style={styles.flex}
        contentContainerStyle={{ paddingBottom: theme.spacing.xxxl }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void load();
            }}
            tintColor={theme.colors.primary}
          />
        }>
        <ScreenContent style={{ gap: theme.spacing.lg, paddingTop: theme.spacing.md }}>
          <Animated.View entering={FadeInDown.duration(380)}>
            <AppText variant="overline" color="accent" style={{ letterSpacing: 1 }}>
              {copy.engagement.recapHeadline}
            </AppText>
            {loading && !data ? (
              <AppText variant="bodySmall" color="muted">
                {copy.engagement.challengeLoading}
              </AppText>
            ) : null}
            {error ? (
              <AppText variant="bodySmall" color="danger">
                {error}
              </AppText>
            ) : null}
          </Animated.View>

          {data ? (
            <>
              <Animated.View entering={FadeInDown.duration(360).delay(40)}>
                <SurfaceCard variant="elevated" style={{ gap: theme.spacing.md }}>
                  <AppText variant="h3" style={{ color: theme.colors.textPrimary }}>
                    {data.headline}
                  </AppText>
                  <AppText variant="caption" color="muted">
                    {copy.engagement.recapWeekRange(data.week.start_date, data.week.end_date)}
                  </AppText>
                  <AppText variant="bodySmall" color="secondary">
                    {copy.home.weekBreakdown(
                      data.week.workouts_completed,
                      data.week.habit_days_completed,
                      data.week.focus_sessions_completed,
                    )}
                  </AppText>
                  <AppText variant="body" style={{ color: theme.colors.primary }}>
                    {copy.home.consistencyValue(data.week.consistency_score)}
                  </AppText>
                  <AppText variant="bodySmall" color="secondary">
                    {copy.engagement.recapStreak(data.current_streak_days)}
                  </AppText>
                  <AppText variant="caption" color="muted">
                    {copy.engagement.recapSuccessDays(data.share_card.payload.success_days_of_7)}
                  </AppText>
                  <Button variant="outline" onPress={() => void onShare()}>
                    {copy.engagement.recapShare}
                  </Button>
                </SurfaceCard>
              </Animated.View>

              {shareTypes.length > 0 ? (
                <Animated.View entering={FadeInDown.duration(320).delay(60)}>
                  <SurfaceCard variant="inset" style={{ gap: theme.spacing.sm }}>
                    <AppText variant="label" color="secondary">
                      {copy.engagement.shareCardTypesTitle}
                    </AppText>
                    <AppText variant="caption" color="muted" style={{ lineHeight: 18 }}>
                      {copy.engagement.shareCardTypesHint}
                    </AppText>
                    {shareTypes.map(t => (
                      <View
                        key={t.id}
                        style={[
                          styles.typeRow,
                          {
                            borderColor: theme.colors.border,
                            backgroundColor: theme.colors.surfaceElevated,
                          },
                        ]}>
                        <AppText variant="bodySmall" style={{ fontWeight: '600' }}>
                          {t.display_name}
                        </AppText>
                        <AppText variant="caption" color="muted" style={{ marginTop: 4 }}>
                          {humanizePascalCaseId(t.id)} ·{' '}
                          {t.payload_keys.map(humanizeSnakeCaseKey).join(' · ')}
                        </AppText>
                      </View>
                    ))}
                  </SurfaceCard>
                </Animated.View>
              ) : null}

              <Animated.View entering={FadeInDown.duration(340).delay(80)}>
                <SurfaceCard variant="flat" style={{ gap: theme.spacing.sm }}>
                  <AppText variant="label" color="secondary">
                    {data.days.length > 0 ? copy.home.weekLabel : copy.engagement.recapEmptyDays}
                  </AppText>
                  {data.days.map(d => (
                    <View
                      key={d.date}
                      style={[
                        styles.dayRow,
                        {
                          borderColor: theme.colors.border,
                          backgroundColor: theme.colors.surfaceElevated,
                        },
                      ]}>
                      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                        <AppText variant="bodySmall" style={{ fontWeight: '600' }}>
                          {formatShortDisplayDate(d.date)}
                        </AppText>
                        <AppText variant="caption" color="muted">
                          {d.had_plan ? copy.engagement.recapHadPlan : copy.engagement.recapNoPlan}
                        </AppText>
                      </View>
                      <AppText variant="caption" color="secondary" style={{ textAlign: 'right' }}>
                        {d.met_two_of_three
                          ? copy.engagement.recapDayMet
                          : copy.engagement.recapDayItems(d.items_done)}
                      </AppText>
                    </View>
                  ))}
                </SurfaceCard>
              </Animated.View>
            </>
          ) : null}
        </ScreenContent>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  typeRow: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
