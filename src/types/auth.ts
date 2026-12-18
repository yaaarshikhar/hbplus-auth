export type UserRole = 'member' | 'admin';

export type AuthStatus =
  | 'initializing'
  | 'unauthenticated'
  | 'authenticating'
  | 'verifying'
  | 'authenticated';

export interface AuthenticatedUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  emailVerified: boolean;
  role: UserRole;
  providerId: string;
  lastLoginAt: string;
}

export interface BackendVerifyResponse {
  verified: boolean;
  user: AuthenticatedUser;
}

export interface AuthContextValue {
  status: AuthStatus;
  user: AuthenticatedUser | null;
  error: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isFirebaseConfigured: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
}
