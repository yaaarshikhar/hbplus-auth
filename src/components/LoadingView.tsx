import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../theme/tokens';
import { BrandWordmark } from './BrandWordmark';

interface LoadingViewProps {
  message?: string;
}

export function LoadingView({
  message = 'Verifying your HB+ session...',
}: LoadingViewProps) {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <BrandWordmark size="lg" />
        <View style={styles.statusRow}>
          <ActivityIndicator size="small" color={colors.green600} />
          <Text style={styles.message}>{message}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxl,
    gap: spacing.lg,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  message: {
    ...typography.body,
    color: colors.navy700,
  },
});
