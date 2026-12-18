import type { Firestore } from 'firebase-admin/firestore';
import type { VerifiedSessionClaims } from '../middleware/verifyToken.js';

export type UserRole = 'member' | 'admin';

export interface StoredUserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  emailVerified: boolean;
  role: UserRole;
  providerId: string;
  lastLoginAt: string;
}

export interface UserProfileStore {
  syncVerifiedUser(claims: VerifiedSessionClaims): Promise<StoredUserProfile>;
}

/**
 * Persists and returns the verified user profile in Firestore.
 * Role is strictly server-controlled: new users always start as 'member'
 * and existing roles are preserved without allowing client overrides.
 */
export class FirestoreUserProfileService implements UserProfileStore {
  constructor(private readonly firestore: Firestore) {}

  async syncVerifiedUser(claims: VerifiedSessionClaims): Promise<StoredUserProfile> {
    const userRef = this.firestore.collection('users').doc(claims.uid);
    const nowIso = new Date().toISOString();

    return this.firestore.runTransaction(async (tx) => {
      const snapshot = await tx.get(userRef);
      const existingData = snapshot.exists ? snapshot.data() : undefined;

      const existingRole: UserRole =
        existingData?.role === 'admin' ? 'admin' : 'member';

      const profile: StoredUserProfile = {
        uid: claims.uid,
        email: claims.email,
        displayName: claims.displayName,
        photoURL: claims.photoURL,
        emailVerified: claims.emailVerified,
        role: existingRole,
        providerId: claims.providerId,
        lastLoginAt: nowIso,
      };

      if (!snapshot.exists) {
        tx.set(userRef, {
          ...profile,
          createdAt: nowIso,
          updatedAt: nowIso,
        });
      } else {
        tx.update(userRef, {
          email: profile.email,
          displayName: profile.displayName,
          photoURL: profile.photoURL,
          emailVerified: profile.emailVerified,
          providerId: profile.providerId,
          lastLoginAt: profile.lastLoginAt,
          updatedAt: nowIso,
        });
      }

      return profile;
    });
  }
}
