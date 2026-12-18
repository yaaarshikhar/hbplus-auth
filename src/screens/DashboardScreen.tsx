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
import { ProfileField } from '../components/ProfileField';
import { UserAvatar } from '../components/UserAvatar';
import { useAuth } from '../context/AuthContext';
import { colors, radii, spacing, typography } from '../theme/tokens';
import { useResponsive } from '../utilities/responsive';

function formatVerifiedTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return date.toLocaleString();
}

export function DashboardScreen() {
  const { user, status, error, signOut, clearError } = useAuth();
  const { isMobile, containerPadding } = useResponsive();

  if (!user) {
    return null;
  }

  const isSigningOut = status === 'authenticating';

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View
          style={[
            styles.headerInner,
            { paddingHorizontal: containerPadding },
          ]}
        >
          <BrandWordmark size="md" />
          <View style={styles.headerActions}>
            <PrimaryButton
              label={isSigningOut ? 'Signing out...' : 'Log out'}
              variant="secondary"
              loading={isSigningOut}
              disabled={isSigningOut}
              onPress={() => {
                void signOut();
              }}
            />
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { padding: containerPadding },
        ]}
      >
        <View style={styles.mainColumn}>
          {error ? (
            <ErrorBanner message={error} onDismiss={clearError} />
          ) : null}

          <View style={styles.card}>
            <View
              style={[
                styles.profileHeader,
                isMobile ? styles.profileHeaderMobile : styles.profileHeaderDesktop,
              ]}
            >
              <UserAvatar
                name={user.displayName}
                photoURL={user.photoURL}
                size={isMobile ? 64 : 76}
              />

              <View style={styles.profileSummary}>
                <View style={styles.statusPill}>
                  <View style={styles.statusDot} />
                  <Text style={styles.statusPillText}>
                    Verified @hbplus.fit Session
                  </Text>
                </View>

                <Text style={typography.h1}>{user.displayName}</Text>
                <Text style={styles.emailText} selectable>
                  {user.email}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.sectionHeader}>
              <Text style={typography.h2}>Account Details</Text>
              <Text style={typography.caption}>
                Identity claims verified by the HB+ backend and synced with
                Firestore.
              </Text>
            </View>

            <View
              style={[
                styles.grid,
                !isMobile && styles.gridDesktop,
              ]}
            >
              <View style={isMobile ? styles.gridItemFull : styles.gridItemHalf}>
                <ProfileField label="Full Name" value={user.displayName} />
              </View>
              <View style={isMobile ? styles.gridItemFull : styles.gridItemHalf}>
                <ProfileField
                  label="Email Address"
                  value={user.email}
                  badge="Verified"
                />
              </View>
              <View style={isMobile ? styles.gridItemFull : styles.gridItemHalf}>
                <ProfileField
                  label="Assigned Role"
                  value={user.role === 'admin' ? 'Admin' : 'User (Member)'}
                  badge="Server-managed"
                />
              </View>
              <View style={isMobile ? styles.gridItemFull : styles.gridItemHalf}>
                <ProfileField
                  label="Authentication Provider"
                  value={user.providerId === 'google.com' ? 'Google OAuth' : user.providerId}
                />
              </View>
              <View style={isMobile ? styles.gridItemFull : styles.gridItemHalf}>
                <ProfileField label="Firebase UID" value={user.uid} />
              </View>
              <View style={isMobile ? styles.gridItemFull : styles.gridItemHalf}>
                <ProfileField
                  label="Last Verified"
                  value={formatVerifiedTimestamp(user.lastLoginAt)}
                />
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.accessSection}>
              <Text style={typography.h2}>Role-Based Access</Text>
              <View style={styles.accessCard}>
                <Text style={styles.accessTitle}>
                  {user.role === 'admin'
                    ? 'Admin Workspace Access Enabled'
                    : 'Standard User Access'}
                </Text>
                <Text style={typography.caption}>
                  {user.role === 'admin'
                    ? 'Your server-verified admin role grants access to organization-wide controls.'
                    : 'You have standard authenticated @hbplus.fit user access. Admin capabilities are restricted to server-assigned Admin accounts.'}
                </Text>
              </View>
            </View>

            <View style={styles.footerRow}>
              <Text style={typography.caption}>
                Permissions are read-only on the client and enforced via
                Firestore security rules.
              </Text>
              <View style={isMobile ? styles.mobileLogoutWrapper : undefined}>
                <PrimaryButton
                  label={isSigningOut ? 'Signing out...' : 'Sign out of HB+'}
                  variant="danger"
                  loading={isSigningOut}
                  disabled={isSigningOut}
                  onPress={() => {
                    void signOut();
                  }}
                />
              </View>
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
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerInner: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scrollContent: {
    flexGrow: 1,
  },
  mainColumn: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    gap: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxl,
    gap: spacing.xl,
  },
  profileHeader: {
    gap: spacing.lg,
  },
  profileHeaderMobile: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  profileHeaderDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileSummary: {
    flex: 1,
    gap: spacing.xs,
  },
  statusPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.green50,
    borderWidth: 1,
    borderColor: colors.greenBorder,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    marginBottom: spacing.xs,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: radii.full,
    backgroundColor: colors.green600,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.green700,
  },
  emailText: {
    ...typography.body,
    color: colors.navy600,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  sectionHeader: {
    gap: spacing.xs,
  },
  grid: {
    gap: spacing.md,
  },
  gridDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridItemFull: {
    width: '100%',
  },
  gridItemHalf: {
    width: '48.8%',
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingTop: spacing.sm,
  },
  accessSection: {
    gap: spacing.sm,
  },
  accessCard: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  accessTitle: {
    ...typography.bodyStrong,
  },
  mobileLogoutWrapper: {
    width: '100%',
  },
});
