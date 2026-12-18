import 'dotenv/config';
import { createApp } from './app.js';
import { initFirebaseAdmin } from './services/firebaseAdmin.js';
import { FirestoreUserProfileService } from './services/userProfileService.js';

const port = Number(process.env.PORT) || 4000;
const projectId = process.env.FIREBASE_PROJECT_ID?.trim() || 'hbplus-auth-8c35e';
const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin: string) => origin.trim())
  : [];

const { context, error } = initFirebaseAdmin();

if (error) {
  console.warn(`[HB+ Backend] ${error}`);
} else {
  console.log(`[HB+ Backend] Firebase Admin initialized for project: ${projectId}`);
}

const profileService = context ? new FirestoreUserProfileService(context.firestore) : null;

const app = createApp({
  getVerifier: () => (context ? context.auth : null),
  getProfileStore: () => profileService,
  projectId,
  corsOrigins,
});

app.listen(port, () => {
  console.log(`[HB+ Backend] Verification server listening on http://localhost:${port}`);
});
