import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Vibration, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuth } from '../../auth/AuthContext';
import { ApiError } from '../../api/types';
import type {
  ChallengeComment,
  ChallengeDetail,
  LeaderboardEntry,
} from '../../api/engagementApi';
import {
  deleteBlockUser,
  getChallenge,
  getChallengeComments,
  getChallengeLeaderboard,
  getMyBlocks,
  postBlockUser,
  postChallengeCheer,
  postChallengeComment,
  postJoinChallenge,
  postReportChallenge,
  reportChallengeComment,
} from '../../api/engagementApi';
import { AnimatedCheerRow, CheerBurst } from '../../components/engagement';
import { PressableScale } from '../../components/interaction';
import { AmbientBackdrop, ScreenContent, SurfaceCard } from '../../components/layout';
import { AppText, Button, TextArea } from '../../components/ui';
import { copy } from '../../config/copy';
import { formatCommentTimestamp, formatYmdRange } from '../../lib/formatDisplayDate';
import type { EngageStackParamList, MainTabParamList } from '../../navigation/types';
import { useTheme } from '../../theme';

type Nav = NativeStackNavigationProp<EngageStackParamList, 'ChallengeDetail'>;
type R = RouteProp<EngageStackParamList, 'ChallengeDetail'>;

export function ChallengeDetailScreen({ route }: { navigation: Nav; route: R }) {
  const navigation = useNavigation<Nav>();
  const theme = useTheme();
  const { token, user } = useAuth();
  const { challengeId } = route.params;

  const [challenge, setChallenge] = useState<ChallengeDetail | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [comments, setComments] = useState<ChallengeComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [cheeringId, setCheeringId] = useState<number | null>(null);
  const [blockingId, setBlockingId] = useState<number | null>(null);
  /** User IDs you have blocked (from GET /me/blocks); used for Unblock on leaderboard. */
  const [blockedIds, setBlockedIds] = useState<number[]>([]);
  const [commentBody, setCommentBody] = useState('');
  const [postingComment, setPostingComment] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Drives cheer burst + row bounce for the row that was cheered. */
  const [cheerBurst, setCheerBurst] = useState<{ userId: number; key: number } | null>(null);
  /** Newly posted comment id — entrance animation, then cleared. */
  const [highlightCommentId, setHighlightCommentId] = useState<number | null>(null);

  const burstPalette = useMemo(
    () => [
      theme.colors.accent,
      theme.colors.primary,
      theme.colors.success,
      theme.colors.warning,
      theme.colors.accentMuted,
      theme.colors.primaryMuted,
    ],
    [theme.colors],
  );

  const refreshLeaderboardOnly = useCallback(async () => {
    if (!token) return;
    try {
      const lb = await getChallengeLeaderboard(token, challengeId);
      setLeaderboard(lb.leaderboard);
    } catch {
      /* keep local state */
    }
  }, [token, challengeId]);

  const loadDetail = useCallback(async () => {
    if (!token) return;
    setError(null);
    try {
      const d = await getChallenge(token, challengeId);
      setChallenge(d.challenge);
      if (d.challenge.is_participant) {
        const [lb, cm, blocks] = await Promise.all([
          getChallengeLeaderboard(token, challengeId),
          getChallengeComments(token, challengeId),
          getMyBlocks(token),
        ]);
        setLeaderboard(lb.leaderboard);
        setComments(cm.comments);
        setBlockedIds(blocks.blocked_users.map(u => u.id));
      } else {
        setLeaderboard([]);
        setComments([]);
        setBlockedIds([]);
      }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : copy.engagement.challengeDetailError);
    } finally {
      setLoading(false);
    }
  }, [token, challengeId]);

  useEffect(() => {
    setLoading(true);
    void loadDetail();
  }, [loadDetail]);

  useLayoutEffect(() => {
    if (challenge?.title) {
      navigation.setOptions({ title: challenge.title });
    }
  }, [challenge?.title, navigation]);

  useEffect(() => {
    if (highlightCommentId === null) return;
    const t = setTimeout(() => setHighlightCommentId(null), 900);
    return () => clearTimeout(t);
  }, [highlightCommentId]);

  const join = useCallback(async () => {
    if (!token) return;
    setJoining(true);
    setError(null);
    try {
      await postJoinChallenge(token, challengeId);
      await loadDetail();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : copy.engagement.joinError);
    } finally {
      setJoining(false);
    }
  }, [token, challengeId, loadDetail]);

  const cheer = useCallback(
    async (toUserId: number) => {
      if (!token || toUserId === user?.id) return;
      setCheeringId(toUserId);
      setError(null);
      try {
        await postChallengeCheer(token, challengeId, { to_user_id: toUserId });
        setLeaderboard(prev =>
          prev.map(r =>
            r.user_id === toUserId ? { ...r, cheers_received: r.cheers_received + 1 } : r,
          ),
        );
        setCheerBurst({ userId: toUserId, key: Date.now() });
        if (Platform.OS === 'android') {
          Vibration.vibrate(14);
        }
      } catch (e) {
        setError(e instanceof ApiError ? e.message : copy.engagement.cheerError);
      } finally {
        setCheeringId(null);
      }
    },
    [token, challengeId, user?.id],
  );

  const postComment = useCallback(async () => {
    if (!token || !user || !commentBody.trim()) return;
    const trimmed = commentBody.trim();
    setPostingComment(true);
    setError(null);
    try {
      const res = await postChallengeComment(token, challengeId, { body: trimmed });
      setCommentBody('');
      setHighlightCommentId(res.comment_id);
      setComments(prev => [
        ...prev,
        {
          id: res.comment_id,
          user_id: user.id,
          body: trimmed,
          created_at: new Date().toISOString(),
        },
      ]);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : copy.engagement.commentError);
    } finally {
      setPostingComment(false);
    }
  }, [token, challengeId, commentBody, user]);

  const onReportChallenge = useCallback(() => {
    Alert.alert(
      copy.engagement.reportChallengeConfirmTitle,
      copy.engagement.reportChallengeConfirmBody,
      [
        { text: copy.common.back, style: 'cancel' },
        {
          text: copy.engagement.reportSubmit,
          style: 'destructive',
          onPress: () => {
            void (async () => {
              if (!token) return;
              try {
                await postReportChallenge(token, challengeId, {});
                setError(null);
              } catch (e) {
                setError(e instanceof ApiError ? e.message : copy.engagement.reportError);
              }
            })();
          },
        },
      ],
    );
  }, [token, challengeId]);

  const unblockUser = useCallback(
    async (targetUserId: number) => {
      if (!token) return;
      setBlockingId(targetUserId);
      setError(null);
      try {
        await deleteBlockUser(token, targetUserId);
        setBlockedIds(prev => prev.filter(id => id !== targetUserId));
        await refreshLeaderboardOnly();
      } catch (e) {
        setError(e instanceof ApiError ? e.message : copy.engagement.unblockError);
      } finally {
        setBlockingId(null);
      }
    },
    [token, refreshLeaderboardOnly],
  );

  const onBlockUser = useCallback(
    (targetUserId: number, displayName: string) => {
      Alert.alert(
        copy.engagement.blockUserConfirmTitle,
        copy.engagement.blockUserConfirmBody,
        [
          { text: copy.common.cancel, style: 'cancel' },
          {
            text: copy.engagement.blockUser,
            style: 'destructive',
            onPress: () => {
              void (async () => {
                if (!token) return;
                setBlockingId(targetUserId);
                setError(null);
                try {
                  await postBlockUser(token, targetUserId);
                  setBlockedIds(prev => (prev.includes(targetUserId) ? prev : [...prev, targetUserId]));
                  setLeaderboard(prev =>
                    prev.map(r =>
                      r.user_id === targetUserId ? { ...r, name: 'Member' } : r,
                    ),
                  );
                  Alert.alert(
                    copy.engagement.blockSuccessTitle,
                    copy.engagement.blockSuccessBody(displayName),
                    [
                      {
                        text: copy.engagement.blockSuccessUnblockNow,
                        onPress: () => void unblockUser(targetUserId),
                      },
                      { text: copy.engagement.blockSuccessOk, style: 'cancel' },
                    ],
                  );
                } catch (e) {
                  setError(e instanceof ApiError ? e.message : copy.engagement.blockError);
                } finally {
                  setBlockingId(null);
                }
              })();
            },
          },
        ],
      );
    },
    [token, unblockUser],
  );

  const onReport = useCallback(
    (c: ChallengeComment) => {
      Alert.alert(
        copy.engagement.reportConfirmTitle,
        copy.engagement.reportConfirmBody,
        [
          { text: copy.common.back, style: 'cancel' },
          {
            text: copy.engagement.reportSubmit,
            style: 'destructive',
            onPress: () => {
              void (async () => {
                if (!token) return;
                try {
                  await reportChallengeComment(token, c.id, {});
                  setComments(prev => prev.filter(x => x.id !== c.id));
                } catch (e) {
                  setError(e instanceof ApiError ? e.message : copy.engagement.reportError);
                }
              })();
            },
          },
        ],
      );
    },
    [token],
  );

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AmbientBackdrop />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={styles.flex}
        contentContainerStyle={{ paddingBottom: theme.spacing.xxxl }}>
        <ScreenContent style={{ gap: theme.spacing.lg, paddingTop: theme.spacing.md }}>
          {loading && !challenge ? (
            <AppText variant="bodySmall" color="muted">
              {copy.engagement.challengeLoading}
            </AppText>
          ) : null}
          {error ? (
            <AppText variant="bodySmall" color="danger">
              {error}
            </AppText>
          ) : null}

          {challenge ? (
            <>
              <View>
                <SurfaceCard variant="elevated" style={{ gap: theme.spacing.sm }}>
                  <AppText variant="h3" style={{ color: theme.colors.textPrimary }}>
                    {challenge.title}
                  </AppText>
                  {challenge.description ? (
                    <AppText variant="bodySmall" color="secondary">
                      {challenge.description}
                    </AppText>
                  ) : null}
                  <AppText variant="caption" color="muted">
                    {formatYmdRange(challenge.start_date, challenge.end_date)}
                  </AppText>
                  <AppText variant="caption" color="secondary">
                    {copy.engagement.challengeParticipants(challenge.participants_count)}
                  </AppText>
                  {challenge.is_hidden && user?.id === challenge.creator_id ? (
                    <AppText variant="caption" color="warning">
                      {copy.engagement.challengeHiddenFromListing}
                    </AppText>
                  ) : null}
                  {challenge.is_participant ? (
                    <AppText variant="label" color="primary">
                      {copy.engagement.challengeJoined}
                    </AppText>
                  ) : (
                    <Button variant="primary" loading={joining} onPress={() => void join()}>
                      {copy.engagement.challengeJoin}
                    </Button>
                  )}
                  {user && user.id !== challenge.creator_id ? (
                    <PressableScale pressedScale={0.98} onPress={onReportChallenge}>
                      <AppText variant="caption" color="danger">
                        {copy.engagement.reportChallenge}
                      </AppText>
                    </PressableScale>
                  ) : null}
                </SurfaceCard>
              </View>

              {challenge.is_participant ? (
                <Animated.View
                  style={{ gap: theme.spacing.lg }}
                  entering={FadeInDown.duration(380).springify().damping(17)}>
                  <View>
                    <SurfaceCard variant="flat" style={{ gap: theme.spacing.sm }}>
                      <View style={{ gap: theme.spacing.xs }}>
                        <AppText variant="label" color="secondary">
                          {copy.engagement.leaderboardTitle}
                        </AppText>
                        <PressableScale
                          pressedScale={0.98}
                          onPress={() =>
                            navigation
                              .getParent<BottomTabNavigationProp<MainTabParamList>>()
                              ?.navigate('Settings', { screen: 'BlockedUsers' })
                          }>
                          <AppText variant="caption" color="primary">
                            {copy.engagement.manageBlockedLink}
                          </AppText>
                        </PressableScale>
                      </View>
                      {leaderboard.length === 0 ? (
                        <AppText variant="caption" color="muted">
                          {copy.engagement.leaderboardEmpty}
                        </AppText>
                      ) : (
                        leaderboard.map(row => {
                          const isSelf = row.user_id === user?.id;
                          const busy = cheeringId === row.user_id;
                          const blockBusy = blockingId === row.user_id;
                          const isBlocked = blockedIds.includes(row.user_id);
                          const rowBurstKey =
                            cheerBurst?.userId === row.user_id ? cheerBurst.key : 0;
                          return (
                            <AnimatedCheerRow
                              key={row.user_id}
                              burstKey={rowBurstKey}
                              style={[
                                styles.lbRow,
                                {
                                  borderColor: theme.colors.border,
                                  backgroundColor: theme.colors.surfaceElevated,
                                  overflow: 'visible',
                                },
                              ]}>
                              <CheerBurst burstKey={rowBurstKey} palette={burstPalette} />
                              <View style={{ flex: 1, minWidth: 0 }}>
                                <AppText variant="bodySmall" style={{ fontWeight: '600' }}>
                                  #{row.rank} {row.name}
                                </AppText>
                                <AppText variant="caption" color="muted">
                                  {copy.engagement.leaderboardRowMeta(row.score, row.cheers_received)}
                                </AppText>
                              </View>
                              {!isSelf ? (
                                <View style={styles.lbActions}>
                                  {isBlocked ? (
                                    <>
                                      <AppText variant="caption" color="muted" style={styles.lbHint}>
                                        {copy.engagement.leaderboardBlockedHint}
                                      </AppText>
                                      <Button
                                        variant="primary"
                                        size="sm"
                                        loading={blockBusy}
                                        disabled={blockBusy || busy}
                                        onPress={() => void unblockUser(row.user_id)}>
                                        {copy.engagement.unblock}
                                      </Button>
                                    </>
                                  ) : (
                                    <>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        loading={busy}
                                        disabled={busy || blockBusy}
                                        onPress={() => void cheer(row.user_id)}>
                                        {copy.engagement.cheer}
                                      </Button>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={blockBusy || busy}
                                        loading={blockBusy}
                                        onPress={() => onBlockUser(row.user_id, row.name)}>
                                        {copy.engagement.blockUser}
                                      </Button>
                                    </>
                                  )}
                                </View>
                              ) : null}
                            </AnimatedCheerRow>
                          );
                        })
                      )}
                    </SurfaceCard>
                  </View>

                  <View>
                    <SurfaceCard variant="flat" style={{ gap: theme.spacing.md }}>
                      <AppText variant="label" color="secondary">
                        {copy.engagement.commentsTitle}
                      </AppText>
                      {comments.map(c => {
                        const box = (
                          <View
                            style={[
                              styles.commentBox,
                              {
                                borderColor: theme.colors.border,
                                backgroundColor: theme.colors.surfaceSoft,
                              },
                            ]}>
                            <AppText variant="caption" color="muted">
                              {formatCommentTimestamp(c.created_at)}
                            </AppText>
                            <AppText variant="bodySmall">{c.body}</AppText>
                            {c.user_id !== user?.id ? (
                              <PressableScale pressedScale={0.98} onPress={() => onReport(c)}>
                                <AppText variant="caption" color="danger">
                                  {copy.engagement.reportComment}
                                </AppText>
                              </PressableScale>
                            ) : null}
                          </View>
                        );
                        return highlightCommentId === c.id ? (
                          <Animated.View
                            key={c.id}
                            entering={FadeInDown.springify().damping(16).stiffness(260)}>
                            {box}
                          </Animated.View>
                        ) : (
                          <View key={c.id}>{box}</View>
                        );
                      })}
                      <TextArea
                        hint={copy.engagement.commentPlaceholder}
                        value={commentBody}
                        onChangeText={setCommentBody}
                        minRows={2}
                      />
                      <Button
                        variant="primary"
                        loading={postingComment}
                        onPress={() => void postComment()}
                        disabled={!commentBody.trim()}>
                        {copy.engagement.postComment}
                      </Button>
                    </SurfaceCard>
                  </View>
                </Animated.View>
              ) : null}
            </>
          ) : null}
        </ScreenContent>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  lbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  lbActions: {
    alignItems: 'flex-end',
    alignSelf: 'center',
    flexShrink: 0,
    gap: 8,
  },
  lbHint: {
    textAlign: 'right',
    lineHeight: 16,
  },
  commentBox: {
    gap: 6,
    padding: 12,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
