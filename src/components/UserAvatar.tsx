import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '../theme/tokens';

interface UserAvatarProps {
  name: string;
  photoURL: string | null;
  size?: number;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'HB';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function UserAvatar({ name, photoURL, size = 64 }: UserAvatarProps) {
  const [imageError, setImageError] = useState(false);

  const dimensionStyle = {
    width: size,
    height: size,
    borderRadius: radii.full,
  };

  if (photoURL && !imageError) {
    return (
      <Image
        source={{ uri: photoURL }}
        style={[styles.image, dimensionStyle]}
        onError={() => setImageError(true)}
        accessibilityLabel={`${name} profile picture`}
      />
    );
  }

  return (
    <View
      style={[styles.fallback, dimensionStyle]}
      accessibilityLabel={`${name} initials`}
    >
      <Text style={[styles.initials, { fontSize: Math.round(size * 0.36) }]}>
        {getInitials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  fallback: {
    backgroundColor: colors.navy900,
    borderWidth: 2,
    borderColor: colors.green600,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: colors.white,
    fontWeight: '700',
  },
});
