import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { onAuthStateChanged, type User } from 'firebase/auth';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Platform } from 'react-native';
import {
  signInWithGoogleIdToken,
  signInWithGoogleWeb,
  signOutFirebase,
} from '../services/authService';
import { verifySessionWithBackend } from '../services/backendApi';
import {
  getFirebaseAuth,
  googleOAuthClientIds,
  isFirebaseConfigured,
} from '../services/firebase';
import type { AuthContextValue, AuthStatus, AuthenticatedUser } from '../types/auth';
import {
  isAllowedDomainEmail,
  RESTRICTED_DOMAIN_ERROR,
} from '../utilities/domainValidation';
import { mapAuthErrorMessage } from '../utilities/errorMessages';

WebBrowser.maybeCompleteAuthSession();

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface NativeGoogleBridgeProps {
  onPromptReady: (prompt: (() => Promise<void>) | null) => void;
  onIdTokenReceived: (idToken: string) => Promise<void>;
  onAuthCancelOrError: (message: string) => void;
}

function NativeGoogleAuthBridge({
  onPromptReady,
  onIdTokenReceived,
  onAuthCancelOrError,
}: NativeGoogleBridgeProps) {
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    webClientId: googleOAuthClientIds.webClientId || undefined,
    iosClientId: googleOAuthClientIds.iosClientId || undefined,
    androidClientId: googleOAuthClientIds.androidClientId || undefined,
    selectAccount: true,
    extraParams: {
      hd: 'hbplus.fit',
    },
  });

  useEffect(() => {
    if (!request) {
      onPromptReady(null);
      return;
    }

    onPromptReady(async () => {
      await promptAsync();
    });

    return () => {
      onPromptReady(null);
    };
  }, [request, promptAsync, onPromptReady]);

  useEffect(() => {
    if (!response) {
      return;
    }

    if (response.type === 'success') {
      const idToken =
        response.params?.id_token || response.authentication?.idToken;
      if (idToken) {
        void onIdTokenReceived(idToken);
      } else {
        onAuthCancelOrError(
          'Google sign-in did not return an ID token. Check your OAuth client configuration.',
        );
      }
      return;
    }

    if (response.type === 'cancel' || response.type === 'dismiss') {
      onAuthCancelOrError('Sign-in was cancelled before completion.');
      return;
    }

    if (response.type === 'error') {
      onAuthCancelOrError(
        response.error?.message || 'Unable to complete Google sign-in.',
      );
    }
  }, [response, onIdTokenReceived, onAuthCancelOrError]);

  return null;
}

function hasNativeGoogleClientId(): boolean {
  if (Platform.OS === 'ios') {
    return Boolean(googleOAuthClientIds.iosClientId);
  }
  if (Platform.OS === 'android') {
    return Boolean(googleOAuthClientIds.androidClientId);
  }
  return false;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>(
    isFirebaseConfigured ? 'initializing' : 'unauthenticated',
  );
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [error, setError] = useState<string | null>(null);

  const verificationSeqRef = useRef(0);
  const nativePromptRef = useRef<(() => Promise<void>) | null>(null);

  const validateAndVerifyFirebaseUser = useCallback(
    async (firebaseUser: User) => {
      const seq = ++verificationSeqRef.current;
      const auth = getFirebaseAuth();

      if (!isAllowedDomainEmail(firebaseUser.email)) {
        setError(RESTRICTED_DOMAIN_ERROR);
        setUser(null);
        setStatus('unauthenticated');
        if (auth) {
          await signOutFirebase(auth).catch(() => undefined);
        }
        return;
      }

      if (!firebaseUser.emailVerified) {
        setError('Your email address must be verified before accessing HB+.');
        setUser(null);
        setStatus('unauthenticated');
        if (auth) {
          await signOutFirebase(auth).catch(() => undefined);
        }
        return;
      }

      setStatus('verifying');

      try {
        const idToken = await firebaseUser.getIdToken(true);
        const verifiedUser = await verifySessionWithBackend(idToken);

        if (seq !== verificationSeqRef.current) {
          return;
        }

        if (!isAllowedDomainEmail(verifiedUser.email)) {
          setError(RESTRICTED_DOMAIN_ERROR);
          setUser(null);
          setStatus('unauthenticated');
          if (auth) {
            await signOutFirebase(auth).catch(() => undefined);
          }
          return;
        }

        setUser(verifiedUser);
        setError(null);
        setStatus('authenticated');
      } catch (err) {
        if (seq !== verificationSeqRef.current) {
          return;
        }

        setError(mapAuthErrorMessage(err));
        setUser(null);
        setStatus('unauthenticated');
        if (auth) {
          await signOutFirebase(auth).catch(() => undefined);
        }
      }
    },
    [],
  );

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setStatus('unauthenticated');
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        verificationSeqRef.current += 1;
        setUser(null);
        setStatus('unauthenticated');
        return;
      }

      void validateAndVerifyFirebaseUser(firebaseUser);
    });

    return unsubscribe;
  }, [validateAndVerifyFirebaseUser]);

  const handlePromptReady = useCallback(
    (prompt: (() => Promise<void>) | null) => {
      nativePromptRef.current = prompt;
    },
    [],
  );

  const handleNativeIdToken = useCallback(async (idToken: string) => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setError('Firebase authentication is not configured.');
      setStatus('unauthenticated');
      return;
    }

    try {
      await signInWithGoogleIdToken(auth, idToken);
    } catch (err) {
      setError(mapAuthErrorMessage(err));
      setStatus('unauthenticated');
    }
  }, []);

  const handleNativeAuthCancelOrError = useCallback((message: string) => {
    setError(message);
    setStatus('unauthenticated');
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setError(null);

    if (!isFirebaseConfigured) {
      setError(
        'Firebase web configuration is missing. Add your EXPO_PUBLIC_FIREBASE_* values to .env and restart Expo.',
      );
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      setError('Unable to initialize Firebase Auth.');
      return;
    }

    if (Platform.OS === 'web') {
      setStatus('authenticating');
      try {
        await signInWithGoogleWeb(auth);
      } catch (err) {
        setError(mapAuthErrorMessage(err));
        setStatus('unauthenticated');
      }
      return;
    }

    if (!hasNativeGoogleClientId()) {
      const missingKey =
        Platform.OS === 'ios'
          ? 'EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID'
          : 'EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID';
      setError(
        `Google OAuth client ID (${missingKey}) is not configured in .env for ${Platform.OS}.`,
      );
      return;
    }

    if (!nativePromptRef.current) {
      setError('Google Sign-In is still initializing. Please try again.');
      return;
    }

    setStatus('authenticating');
    try {
      await nativePromptRef.current();
    } catch (err) {
      setError(mapAuthErrorMessage(err));
      setStatus('unauthenticated');
    }
  }, []);

  const signOut = useCallback(async () => {
    const auth = getFirebaseAuth();
    setError(null);
    verificationSeqRef.current += 1;
    setStatus('authenticating');

    try {
      if (auth) {
        await signOutFirebase(auth);
      }
    } catch (err) {
      setError(mapAuthErrorMessage(err));
    } finally {
      setUser(null);
      setStatus('unauthenticated');
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      error,
      isLoading:
        status === 'initializing' ||
        status === 'authenticating' ||
        status === 'verifying',
      isAuthenticated: status === 'authenticated' && user !== null,
      isFirebaseConfigured,
      signInWithGoogle,
      signOut,
      clearError,
    }),
    [status, user, error, signInWithGoogle, signOut, clearError],
  );

  const shouldMountNativeBridge =
    Platform.OS !== 'web' && isFirebaseConfigured && hasNativeGoogleClientId();

  return (
    <AuthContext.Provider value={value}>
      {shouldMountNativeBridge ? (
        <NativeGoogleAuthBridge
          onPromptReady={handlePromptReady}
          onIdTokenReceived={handleNativeIdToken}
          onAuthCancelOrError={handleNativeAuthCancelOrError}
        />
      ) : null}
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return ctx;
}
