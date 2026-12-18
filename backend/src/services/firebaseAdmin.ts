import fs from 'node:fs';
import path from 'node:path';
import { cert, getApps, initializeApp, applicationDefault, type App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

export interface FirebaseAdminContext {
  app: App;
  auth: Auth;
  firestore: Firestore;
  configured: boolean;
}

function loadServiceAccountFromEnv(): Record<string, unknown> | null {
  const inlineJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (inlineJson) {
    return JSON.parse(inlineJson) as Record<string, unknown>;
  }

  const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim();
  if (keyPath) {
    const resolved = path.isAbsolute(keyPath)
      ? keyPath
      : path.resolve(process.cwd(), keyPath);
    if (fs.existsSync(resolved)) {
      return JSON.parse(fs.readFileSync(resolved, 'utf8')) as Record<string, unknown>;
    }
  }

  return null;
}

export function initFirebaseAdmin(): {
  context: FirebaseAdminContext | null;
  error: string | null;
} {
  try {
    const existing = getApps()[0];
    if (existing) {
      return {
        context: {
          app: existing,
          auth: getAuth(existing),
          firestore: getFirestore(existing),
          configured: true,
        },
        error: null,
      };
    }

    const projectId = process.env.FIREBASE_PROJECT_ID?.trim() || 'hbplus-auth-8c35e';
    const serviceAccount = loadServiceAccountFromEnv();

    if (serviceAccount) {
      const app = initializeApp({
        credential: cert(serviceAccount),
        projectId,
      });
      return {
        context: {
          app,
          auth: getAuth(app),
          firestore: getFirestore(app),
          configured: true,
        },
        error: null,
      };
    }

    // Fall back to Google Application Default Credentials when deployed on GCP / Firebase
    if (process.env.K_SERVICE || process.env.FUNCTION_TARGET || process.env.GOOGLE_CLOUD_PROJECT) {
      const app = initializeApp({
        credential: applicationDefault(),
        projectId,
      });
      return {
        context: {
          app,
          auth: getAuth(app),
          firestore: getFirestore(app),
          configured: true,
        },
        error: null,
      };
    }

    return {
      context: null,
      error:
        'Firebase Admin credentials are not configured. Set GOOGLE_APPLICATION_CREDENTIALS or FIREBASE_SERVICE_ACCOUNT_JSON in backend/.env.',
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      context: null,
      error: `Failed to initialize Firebase Admin SDK: ${message}`,
    };
  }
}
