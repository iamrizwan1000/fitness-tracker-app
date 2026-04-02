import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { copy } from '../../config/copy';
import { useTheme } from '../../theme';
import { FormField } from './FormField';
import { AppText } from './AppText';
import { Button } from './Button';

export type DatePickerFieldProps = {
  label: string;
  hint?: string;
  error?: string;
  value: Date;
  onChange: (next: Date) => void;
  minimumDate?: Date;
  maximumDate?: Date;
  containerStyle?: ViewStyle;
};

function formatPickerLabel(d: Date): string {
  if (Number.isNaN(d.getTime())) {
    return '—';
  }
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Native date picker: Android system dialog, iOS modal with spinner + Done.
 */
export function DatePickerField({
  label,
  hint,
  error,
  value,
  onChange,
  minimumDate,
  maximumDate,
  containerStyle,
}: DatePickerFieldProps) {
  const theme = useTheme();
  const [iosOpen, setIosOpen] = useState(false);
  const [iosTemp, setIosTemp] = useState(value);

  useEffect(() => {
    if (iosOpen) {
      setIosTemp(value);
    }
  }, [iosOpen, value]);

  const openPicker = useCallback(() => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value,
        mode: 'date',
        minimumDate,
        maximumDate,
        onChange: (event, date) => {
          if (event.type === 'set' && date) {
            onChange(date);
          }
        },
      });
    } else {
      setIosOpen(true);
    }
  }, [value, minimumDate, maximumDate, onChange]);

  const confirmIos = useCallback(() => {
    onChange(iosTemp);
    setIosOpen(false);
  }, [iosTemp, onChange]);

  return (
    <FormField label={label} hint={hint} error={error}>
      <Pressable
        accessibilityRole="button"
        onPress={openPicker}
        style={[
          styles.tap,
          {
            borderRadius: theme.radii.lg,
            borderWidth: StyleSheet.hairlineWidth * 2,
            borderColor: error ? theme.colors.danger : theme.colors.borderStrong,
            backgroundColor: theme.colors.surfaceElevated,
            paddingVertical: theme.spacing.md,
            paddingHorizontal: theme.spacing.lg,
          },
          containerStyle,
        ]}>
        <AppText variant="body" style={{ color: theme.colors.textPrimary }}>
          {formatPickerLabel(value)}
        </AppText>
      </Pressable>

      {Platform.OS === 'ios' ? (
        <Modal visible={iosOpen} transparent animationType="slide" onRequestClose={() => setIosOpen(false)}>
          <View style={[styles.modalRoot, { backgroundColor: 'rgba(0,0,0,0.45)' }]}>
            <Pressable style={styles.modalFlexFill} onPress={() => setIosOpen(false)} />
            <View
              style={[
                styles.sheet,
                {
                  backgroundColor: theme.colors.surface,
                  paddingBottom: theme.spacing.lg,
                },
              ]}>
              <View style={[styles.sheetHeader, { gap: theme.spacing.sm }]}>
                <Button variant="ghost" size="sm" onPress={() => setIosOpen(false)}>
                  {copy.common.cancel}
                </Button>
                <Button variant="primary" size="sm" onPress={confirmIos}>
                  {copy.common.done}
                </Button>
              </View>
              <DateTimePicker
                value={iosTemp}
                mode="date"
                display="spinner"
                minimumDate={minimumDate}
                maximumDate={maximumDate}
                onChange={(_, date) => {
                  if (date) {
                    setIosTemp(date);
                  }
                }}
              />
            </View>
          </View>
        </Modal>
      ) : null}
    </FormField>
  );
}

const styles = StyleSheet.create({
  tap: {
    justifyContent: 'center',
    minHeight: 48,
  },
  modalRoot: {
    flex: 1,
  },
  modalFlexFill: {
    flex: 1,
  },
  sheet: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 8,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
});
