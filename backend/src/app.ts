import cors from 'cors';
import express, { type Express } from 'express';
import {
  createVerifyTokenMiddleware,
  type AuthenticatedRequest,
  type TokenVerifier,
} from './middleware/verifyToken.js';
import type { UserProfileStore } from './services/userProfileService.js';
import { ALLOWED_EMAIL_DOMAIN } from './utils/domainValidation.js';

export interface AppDependencies {
  getVerifier: () => TokenVerifier | null;
  getProfileStore: () => UserProfileStore | null;
  projectId: string;
  corsOrigins?: string[];
}

export function createApp(deps: AppDependencies): Express {
  const app = express();

  const allowedOrigins = deps.corsOrigins?.filter(Boolean) ?? [];
  app.use(
    cors({
      origin:
        allowedOrigins.length > 0
          ? allowedOrigins
          : [
              /^http:\/\/localhost:\d+$/,
              /^http:\/\/127\.0\.0\.1:\d+$/,
              /^exp:\/\/.+$/,
            ],
      credentials: false,
    }),
  );

  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      projectId: deps.projectId,
      allowedDomain: ALLOWED_EMAIL_DOMAIN,
      firebaseAdminConfigured: deps.getVerifier() !== null,
    });
  });

  const verifySession = createVerifyTokenMiddleware(deps.getVerifier);

  app.post(
    '/api/auth/verify',
    verifySession,
    async (req: AuthenticatedRequest, res) => {
      const verifiedUser = req.verifiedUser;
      const profileStore = deps.getProfileStore();

      if (!verifiedUser || !profileStore) {
        res.status(503).json({
          error: 'User profile service is unavailable.',
          code: 'SERVICE_UNAVAILABLE',
        });
        return;
      }

      try {
        const profile = await profileStore.syncVerifiedUser(verifiedUser);
        res.status(200).json({
          verified: true,
          user: profile,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown Firestore error';
        console.error('[auth/verify] Failed to sync user profile:', message);
        res.status(500).json({
          error:
            'Verified token, but failed to sync user profile in Firestore. Ensure Cloud Firestore is enabled in Firebase Console.',
          code: 'PROFILE_SYNC_FAILED',
        });
      }
    },
  );

  return app;
}
