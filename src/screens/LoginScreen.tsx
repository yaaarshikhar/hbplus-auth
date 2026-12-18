import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandWordmark } from '../components/BrandWordmark';
import { ErrorBanner } from '../components/ErrorBanner';
import { PrimaryButton } from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { colors, radii, spacing, typography } from '../theme/tokens';
import { useResponsive } from '../utilities/responsive';

function GoogleMark() {
  return (
    <View style={styles.googleMark}>
      <Text style={styles.googleMarkText}>G</Text>
    </View>
  );
}

export function LoginScreen() {
  const {
    status,
    error,
    isFirebaseConfigured,
    signInWithGoogle,
    clearError,
  } = useAuth();
  const { isMobile, containerPadding } = useResponsive();

  const isSigningIn = status === 'authenticating';
  const isVerifying = status === 'verifying';
  const isBusy = isSigningIn || isVerifying;

  const buttonLabel = isVerifying
    ? 'Verifying domain & session...'
    : isSigningIn
      ? 'Signing in with Google...'
      : 'Login with Google';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { padding: containerPadding },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.card, isMobile ? styles.cardMobile : styles.cardDesktop]}>
          <View style={styles.topAccent} />

          <View style={styles.cardBody}>
            <BrandWordmark
              size="lg"
              subtitle="Internal Workforce Portal"
            />

            <View style={styles.headingGroup}>
              <Text style={typography.h1}>Sign in to continue</Text>
              <Text style={styles.description}>
                Authenticate with your official{' '}
                <Text style={styles.domainHighlight}>@hbplus.fit</Text> Google
                account to access the HB+ dashboard.
              </Text>
            </View>

            {!isFirebaseConfigured ? (
              <View style={styles.configNotice}>
                <Text style={styles.configNoticeTitle}>
                  Firebase Configuration Required
                </Text>
                <Text style={styles.configNoticeText}>
                  Copy <Text style={styles.mono}>.env.example</Text> to{' '}
                  <Text style={styles.mono}>.env</Text> and add the web
                  credentials for project{' '}
                  <Text style={styles.mono}>hbplus-auth-8c35e</Text>.
                </Text>
              </View>
            ) : null}

            {error ? (
              <ErrorBanner message={error} onDismiss={clearError} />
            ) : null}

            <View style={styles.actionArea}>
              <PrimaryButton
                label={buttonLabel}
                onPress={() => {
                  void signInWithGoogle();
                }}
                loading={isBusy}
                disabled={isBusy}
                leftAdornment={<GoogleMark />}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.policyNote}>
              <Text style={styles.policyTitle}>Domain Access Policy</Text>
              <Text style={styles.policyText}>
                Personal Gmail and external workspace domains are blocked. All
                sessions are verified server-side before dashboard access is
                granted.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  cardMobile: {
    maxWidth: 440,
  },
  cardDesktop: {
    maxWidth: 460,
  },
  topAccent: {
    height: 4,
    backgroundColor: colors.green600,
  },
  cardBody: {
    padding: spacing.xxl,
    gap: spacing.xl,
  },
  headingGroup: {
    gap: spacing.sm,
  },
  description: {
    ...typography.body,
    color: colors.navy600,
  },
  domainHighlight: {
    fontWeight: '700',
    color: colors.navy900,
  },
  configNotice: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  configNoticeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy800,
  },
  configNoticeText: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.navy600,
  },
  mono: {
    fontWeight: '600',
    color: colors.navy900,
  },
  actionArea: {
    gap: spacing.sm,
  },
  googleMark: {
    width: 22,
    height: 22,
    borderRadius: radii.full,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleMarkText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.navy900,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  policyNote: {
    gap: spacing.xs,
  },
  policyTitle: {
    ...typography.label,
  },
  policyText: {
    ...typography.caption,
  },
});
