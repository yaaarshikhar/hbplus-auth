import { RESTRICTED_DOMAIN_ERROR } from './domainValidation';

interface ErrorLike {
  code?: string;
  message?: string;
}

export function mapAuthErrorMessage(error: unknown): string {
  if (!error) {
    return 'An unexpected authentication error occurred. Please try again.';
  }

  if (typeof error === 'string') {
    return error;
  }

  const err = error as ErrorLike;

  if (err.message === RESTRICTED_DOMAIN_ERROR) {
    return RESTRICTED_DOMAIN_ERROR;
  }

  switch (err.code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in was cancelled before completion.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Please allow popups and try again.';
    case 'auth/network-request-failed':
      return 'Network error while contacting authentication services. Check your connection and try again.';
    case 'auth/too-many-requests':
      return 'Too many sign-in attempts. Please wait a moment and try again.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Contact your HB+ administrator.';
    case 'auth/invalid-credential':
    case 'auth/invalid-id-token':
      return 'Your Google sign-in session could not be verified. Please try again.';
    case 'auth/configuration-not-found':
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is not enabled for this Firebase project.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized for Firebase Authentication. Add it under Authentication -> Settings -> Authorized domains.';
    default:
      return err.message && err.message.trim().length > 0
        ? err.message
        : 'Unable to complete authentication. Please try again.';
  }
}
