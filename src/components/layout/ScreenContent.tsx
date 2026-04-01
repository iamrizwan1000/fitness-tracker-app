import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Use inside ScrollView when content should stretch vertically. */
  grow?: boolean;
};

/**
 * Constrains screen body to theme layout insets and max width so stacked screens stay aligned.
 */
export function ScreenContent({ children, style, grow }: Props) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.base,
        grow && styles.grow,
        {
          maxWidth: theme.layout.contentMaxWidth,
          paddingHorizontal: theme.layout.paddingHorizontal,
        },
        style,
      ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    width: '100%',
    alignSelf: 'center',
  },
  grow: {
    flexGrow: 1,
  },
});
