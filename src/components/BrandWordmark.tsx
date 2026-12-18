import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../theme/tokens';

interface BrandWordmarkProps {
  size?: 'md' | 'lg';
  subtitle?: string;
}

export function BrandWordmark({ size = 'lg', subtitle }: BrandWordmarkProps) {
  const isLarge = size === 'lg';

  return (
    <View style={styles.container}>
      <View style={styles.wordmarkRow}>
        <Text
          style={[
            styles.wordmarkBase,
            isLarge ? styles.wordmarkLarge : styles.wordmarkMedium,
          ]}
          accessibilityRole="header"
        >
          HB
          <Text style={styles.wordmarkAccent}>+</Text>
        </Text>
      </View>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-start',
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  wordmarkBase: {
    fontWeight: '800',
    color: colors.navy900,
    letterSpacing: -0.8,
  },
  wordmarkLarge: {
    fontSize: 32,
    lineHeight: 38,
  },
  wordmarkMedium: {
    fontSize: 22,
    lineHeight: 28,
  },
  wordmarkAccent: {
    color: colors.green600,
  },
  subtitle: {
    marginTop: spacing.xs,
    fontSize: 13,
    lineHeight: 18,
    color: colors.slate500,
    fontWeight: '500',
  },
});
