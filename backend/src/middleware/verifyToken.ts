import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import {
  isAllowedDomainEmail,
  normalizeEmail,
  RESTRICTED_DOMAIN_ERROR,
} from '../utils/domainValidation.js';

export interface VerifiedSessionClaims {
  uid: string;
  email: string;
  emailVerified: boolean;
  displayName: string;
  photoURL: string | null;
  providerId: string;
}

export interface AuthenticatedRequest extends Request {
  verifiedUser?: VerifiedSessionClaims;
}

export interface TokenVerifier {
  verifyIdToken: (idToken: string, checkRevoked?: boolean) => Promise<DecodedIdToken>;
  revokeRefreshTokens?: (uid: string) => Promise<void>;
}

const PRIVILEGED_FIELDS = new Set(['role', 'roles', 'isAdmin', 'admin', 'permissions']);

export function hasPrivilegeEscalationPayload(body: unknown): boolean {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return false;
  }
  return Object.keys(body as Record<string, unknown>).some((key) =>
    PRIVILEGED_FIELDS.has(key),
  );
}

export function createVerifyTokenMiddleware(getVerifier: () => TokenVerifier | null) {
  return async function verifyFirebaseSession(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    const verifier = getVerifier();
    if (!verifier) {
      res.status(503).json({
        error:
          'Backend authentication verification service is not configured with Firebase Admin credentials.',
        code: 'BACKEND_NOT_CONFIGURED',
      });
      return;
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        error: 'Missing or invalid Authorization header.',
        code: 'UNAUTHORIZED',
      });
      return;
    }

    const idToken = authHeader.slice('Bearer '.length).trim();
    if (!idToken) {
      res.status(401).json({
        error: 'Missing Firebase ID token.',
        code: 'UNAUTHORIZED',
      });
      return;
    }

    if (hasPrivilegeEscalationPayload(req.body)) {
      res.status(403).json({
        error: 'Privilege escalation is not permitted. Roles are managed server-side.',
        code: 'FORBIDDEN_ROLE_ASSIGNMENT',
      });
      return;
    }

    try {
      const decoded = await verifier.verifyIdToken(idToken, true);
      const email = normalizeEmail(decoded.email);

      if (!decoded.email_verified || !isAllowedDomainEmail(email)) {
        if (verifier.revokeRefreshTokens) {
          await verifier.revokeRefreshTokens(decoded.uid).catch(() => undefined);
        }
        res.status(403).json({
          error: RESTRICTED_DOMAIN_ERROR,
          code: 'DOMAIN_RESTRICTED',
        });
        return;
      }

      req.verifiedUser = {
        uid: decoded.uid,
        email,
        emailVerified: Boolean(decoded.email_verified),
        displayName:
          typeof decoded.name === 'string' && decoded.name.trim().length > 0
            ? decoded.name.trim()
            : email.split('@')[0],
        photoURL: typeof decoded.picture === 'string' ? decoded.picture : null,
        providerId: decoded.firebase?.sign_in_provider ?? 'google.com',
      };

      next();
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';

      if (code === 'auth/id-token-revoked') {
        res.status(401).json({
          error: 'Session has been revoked. Please sign in again.',
          code: 'TOKEN_REVOKED',
        });
        return;
      }

      res.status(401).json({
        error: 'Invalid or expired Firebase ID token.',
        code: 'INVALID_TOKEN',
      });
    }
  };
}
