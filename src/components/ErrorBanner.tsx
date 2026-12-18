import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from '../theme/tokens';

interface ErrorBannerProps {
  message: string;
  onDismiss?: () => void;
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <View
      style={styles.container}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <View style={styles.indicator} />
      <View style={styles.content}>
        <Text style={styles.title}>Authentication Notice</Text>
        <Text style={styles.message}>{message}</Text>
      </View>
      {onDismiss ? (
        <Pressable
          onPress={onDismiss}
          style={({ pressed }) => [
            styles.dismissButton,
            pressed && styles.dismissButtonPressed,
          ]}
          accessibilityLabel="Dismiss error message"
          accessibilityRole="button"
        >
          <Text style={styles.dismissText}>Dismiss</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.red50,
    borderWidth: 1,
    borderColor: colors.redBorder,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.md,
  },
  indicator: {
    width: 4,
    alignSelf: 'stretch',
    borderRadius: radii.full,
    backgroundColor: colors.red700,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.red700,
    marginBottom: 2,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.navy900,
  },
  dismissButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.sm,
  },
  dismissButtonPressed: {
    backgroundColor: colors.redBorder,
  },
  dismissText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.red700,
  },
});
