import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import { ApiError } from '../../api/types';
import type { BlockedUser } from '../../api/engagementApi';
import { deleteBlockUser, getMyBlocks } from '../../api/engagementApi';
import { AmbientBackdrop, ScreenContent, SurfaceCard } from '../../components/layout';
import { AppText, Button } from '../../components/ui';
import { copy } from '../../config/copy';
import type { SettingsStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme';

type Nav = NativeStackNavigationProp<SettingsStackParamList, 'BlockedUsers'>;

export function BlockedUsersScreen({ navigation: _navigation }: { navigation: Nav }) {
  const theme = useTheme();
  const { token } = useAuth();
  const [users, setUsers] = useState<BlockedUser[]>([]);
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
        const d = await getMyBlocks(token);
        setUsers(d.blocked_users);
      } catch (e) {
        setError(e instanceof ApiError ? e.message : copy.engagement.blockedUsersLoadError);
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

  const unblock = useCallback(
    async (userId: number) => {
      if (!token) return;
      setBusyId(userId);
      setError(null);
      try {
        await deleteBlockUser(token, userId);
        setUsers(prev => prev.filter(u => u.id !== userId));
      } catch (e) {
        setError(e instanceof ApiError ? e.message : copy.engagement.unblockError);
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
          <AppText variant="bodySmall" color="secondary" style={{ lineHeight: 21 }}>
            {copy.engagement.blockedPeopleIntro}
          </AppText>

          {loading && users.length === 0 ? (
            <AppText variant="bodySmall" color="muted">
              {copy.engagement.challengeLoading}
            </AppText>
          ) : null}
          {error ? (
            <AppText variant="bodySmall" color="danger">
              {error}
            </AppText>
          ) : null}
          {!loading && users.length === 0 && !error ? (
            <SurfaceCard variant="inset">
              <AppText variant="bodySmall" color="muted">
                {copy.engagement.blockedUsersEmpty}
              </AppText>
            </SurfaceCard>
          ) : null}
          {users.map(u => (
            <SurfaceCard
              key={u.id}
              variant="elevated"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.spacing.md,
                justifyContent: 'space-between',
              }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <AppText variant="body" style={{ fontWeight: '600' }}>
                  {u.name}
                </AppText>
                <AppText variant="caption" color="muted">
                  {copy.engagement.unblockHint}
                </AppText>
              </View>
              <Button
                variant="primary"
                size="sm"
                loading={busyId === u.id}
                disabled={busyId !== null}
                onPress={() => void unblock(u.id)}>
                {copy.engagement.unblock}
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
