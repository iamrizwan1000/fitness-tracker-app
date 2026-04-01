import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { copy } from '../config/copy';
import { ScreenContent, SurfaceCard } from '../components/layout';
import { useTheme, useThemeMode } from '../theme';
import {
  AppText,
  Button,
  Checkbox,
  Heading,
  RadioGroup,
  RadioOption,
  SecureTextField,
  SwitchField,
  TextArea,
  TextField,
} from '../components/ui';

/**
 * Dev screen: confirms themed primitives render. Replace with real navigation later.
 */
export function ThemeShowcaseScreen() {
  const theme = useTheme();
  const { colorMode, setColorMode, toggleLightDark } = useThemeMode();
  const d = copy.dev;

  const [checked, setChecked] = useState(false);
  const [radio, setRadio] = useState('a');
  const [enabled, setEnabled] = useState(true);
  const [email, setEmail] = useState('');

  return (
    <SafeAreaView
      style={[styles.flex, { backgroundColor: theme.colors.background }]}
      edges={['top', 'left', 'right']}>
      <ScrollView
        style={[styles.scroll, { backgroundColor: theme.colors.background }]}
        contentContainerStyle={[
          styles.content,
          {
            paddingVertical: theme.layout.paddingVertical,
            paddingBottom: theme.spacing.xxxl * 2,
          },
        ]}
        keyboardShouldPersistTaps="handled">
        <ScreenContent style={{ gap: theme.spacing.xxl }}>
          <View style={{ gap: theme.spacing.sm }}>
            <Heading level="h1">{d.themeHeading}</Heading>
            <AppText variant="bodySmall" color="secondary">
              {d.themeSubTemplate(String(colorMode))}
            </AppText>
            <View style={[styles.row, { gap: theme.spacing.sm, flexWrap: 'wrap' }]}>
              <Button size="sm" variant="outline" onPress={() => setColorMode('system')}>
                {d.modeSystem}
              </Button>
              <Button size="sm" variant="outline" onPress={() => setColorMode('light')}>
                {d.modeLight}
              </Button>
              <Button size="sm" variant="outline" onPress={() => setColorMode('dark')}>
                {d.modeDark}
              </Button>
              <Button size="sm" variant="secondary" onPress={toggleLightDark}>
                {d.toggle}
              </Button>
            </View>
          </View>

          <SurfaceCard variant="flat" style={{ gap: theme.spacing.lg }}>
            <Heading level="h2">{d.typography}</Heading>
            <AppText variant="overline" color="muted">
              {d.overlineSample}
            </AppText>
            <Heading level="h3">{d.headingThreeSample}</Heading>
            <AppText variant="body">{d.bodySample}</AppText>
            <AppText variant="bodySmall" color="secondary">
              {d.bodySmallSecondary}
            </AppText>
            <AppText variant="caption" color="muted">
              {d.captionMuted}
            </AppText>
            <AppText variant="label">{d.labelSample}</AppText>
          </SurfaceCard>

          <View style={{ gap: theme.spacing.md }}>
            <Heading level="h2">{d.surfaceCards}</Heading>
            <AppText variant="caption" color="muted">
              {d.surfaceCardsHint}
            </AppText>
            <SurfaceCard variant="elevated" style={{ gap: theme.spacing.sm }}>
              <AppText variant="label" color="secondary">
                {d.elevatedLabel}
              </AppText>
              <AppText variant="bodySmall">{d.elevatedBody}</AppText>
            </SurfaceCard>
            <SurfaceCard variant="flat" style={{ gap: theme.spacing.sm }}>
              <AppText variant="label" color="secondary">
                {d.flatLabel}
              </AppText>
              <AppText variant="bodySmall">{d.flatBody}</AppText>
            </SurfaceCard>
            <SurfaceCard variant="inset" style={{ gap: theme.spacing.sm }}>
              <AppText variant="label" color="secondary">
                {d.insetLabel}
              </AppText>
              <AppText variant="bodySmall">{d.insetBody}</AppText>
            </SurfaceCard>
          </View>

          <View style={{ gap: theme.spacing.md }}>
            <Heading level="h2">{d.buttons}</Heading>
            <View style={[styles.row, { gap: theme.spacing.sm, flexWrap: 'wrap' }]}>
              <Button variant="primary">{d.btnPrimary}</Button>
              <Button variant="secondary">{d.btnSecondary}</Button>
              <Button variant="outline">{d.btnOutline}</Button>
              <Button variant="ghost">{d.btnGhost}</Button>
            </View>
            <Button variant="primary" fullWidth loading>
              {d.btnLoading}
            </Button>
          </View>

          <View style={{ gap: theme.spacing.md }}>
            <Heading level="h2">{d.formInputs}</Heading>
            <TextField
              label={copy.labels.email}
              hint={d.emailHint}
              placeholder={d.emailPlaceholder}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <SecureTextField
              label={copy.labels.password}
              placeholder={d.passwordPlaceholder}
            />
            <TextArea label={d.notesLabel} placeholder={d.notesPlaceholder} />
            <Checkbox
              legend={d.consentLegend}
              label={d.consentLabel}
              checked={checked}
              onCheckedChange={setChecked}
            />
            <RadioGroup label={d.radioGroupLabel} value={radio} onChange={setRadio}>
              <RadioOption value="a" label={d.radioA} />
              <RadioOption value="b" label={d.radioB} />
            </RadioGroup>
            <SwitchField
              label={d.switchLabel}
              description={d.switchDescription}
              value={enabled}
              onValueChange={setEnabled}
            />
            <TextField label={d.fieldErrorLabel} error={d.fieldErrorMessage} />
            <TextField
              label={d.outlinedLabel}
              placeholder={d.outlinedPlaceholder}
              inputVariant="outlined"
            />
          </View>
        </ScreenContent>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flex: 1 },
  content: {},
  row: { flexDirection: 'row', alignItems: 'center' },
});
