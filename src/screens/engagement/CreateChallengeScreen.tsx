import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuth } from '../../auth/AuthContext';
import { ApiError } from '../../api/types';
import { postChallenge } from '../../api/engagementApi';
import { AmbientBackdrop, ScreenContent, SurfaceCard } from '../../components/layout';
import { AppText, Button, DatePickerField, TextArea, TextField } from '../../components/ui';
import { copy } from '../../config/copy';
import { localYmd } from '../../lib/localDate';
import type { EngageStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme';

type Nav = NativeStackNavigationProp<EngageStackParamList, 'CreateChallenge'>;

function atNoon(d: Date): Date {
  const x = new Date(d);
  x.setHours(12, 0, 0, 0);
  return x;
}

function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return atNoon(x);
}

export function CreateChallengeScreen({ navigation }: { navigation: Nav }) {
  const theme = useTheme();
  const { token } = useAuth();
  const todayMin = useMemo(() => atNoon(new Date()), []);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(() => atNoon(new Date()));
  const [endDate, setEndDate] = useState(() => addDays(new Date(), 14));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartChange = useCallback((d: Date) => {
    const s = atNoon(d);
    setStartDate(s);
    setEndDate(prev => (localYmd(prev) < localYmd(s) ? addDays(s, 1) : prev));
  }, []);

  const submit = useCallback(async () => {
    if (!token) return;
    const t = title.trim();
    const sd = localYmd(startDate);
    const ed = localYmd(endDate);
    if (!t) {
      setError(copy.engagement.createValidation);
      return;
    }
    if (ed < sd) {
      setError(copy.engagement.createEndBeforeStart);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const r = await postChallenge(token, {
        title: t,
        ...(description.trim() ? { description: description.trim() } : {}),
        start_date: sd,
        end_date: ed,
      });
      navigation.replace('ChallengeDetail', { challengeId: r.challenge_id });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : copy.dailyLoop.submitError);
    } finally {
      setLoading(false);
    }
  }, [token, title, description, startDate, endDate, navigation]);

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <AmbientBackdrop />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={styles.flex}
        contentContainerStyle={{ paddingBottom: theme.spacing.xxxl }}>
        <ScreenContent style={{ gap: theme.spacing.lg, paddingTop: theme.spacing.md }}>
          <Animated.View entering={FadeInDown.duration(380)}>
            <SurfaceCard variant="elevated" style={{ gap: theme.spacing.md }}>
              <TextField
                label={copy.engagement.createTitleLabel}
                value={title}
                onChangeText={setTitle}
              />
              <DatePickerField
                label={copy.engagement.createStartLabel}
                hint={copy.engagement.createDateHint}
                value={startDate}
                onChange={handleStartChange}
                minimumDate={todayMin}
              />
              <DatePickerField
                label={copy.engagement.createEndLabel}
                hint={copy.engagement.createDateHint}
                value={endDate}
                onChange={d => setEndDate(atNoon(d))}
                minimumDate={startDate}
              />
              <TextArea
                label={copy.engagement.createDescriptionLabel}
                value={description}
                onChangeText={setDescription}
                minRows={3}
              />
              {error ? (
                <AppText variant="bodySmall" color="danger">
                  {error}
                </AppText>
              ) : null}
              <Button variant="primary" fullWidth loading={loading} onPress={() => void submit()}>
                {copy.engagement.createSubmit}
              </Button>
            </SurfaceCard>
          </Animated.View>
        </ScreenContent>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
