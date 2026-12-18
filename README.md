# HB+ Authentication Portal

Cross-platform authentication application for **HB+** built with **React Native**, **Expo**, **React Native Web**, **TypeScript**, **Firebase Authentication**, **Cloud Firestore**, and a **trusted Node.js verification backend**.

## Features & Security Architecture

- **Single Cross-Platform Codebase**: Runs on **Web**, **Android**, and **iOS** via Expo and React Native Web.
- **Google OAuth Sign-In**:
  - Web: Firebase `signInWithPopup` with Google provider.
  - Android & iOS: Expo-compatible OAuth via `expo-auth-session` + `GoogleAuthProvider.credential`.
- **Strict `@hbplus.fit` Domain Enforcement**:
  - Case-insensitive email validation (`^[^\s@]+@hbplus\.fit$`) on both the frontend and trusted backend.
  - Non-`@hbplus.fit` accounts are signed out immediately, have refresh tokens revoked server-side, and are rejected with:
    > `Access restricted. Please login using your official domain email.`
- **Trusted Backend Verification & Firestore Profiles**:
  - `POST /api/auth/verify` cryptographically verifies the Firebase ID token via `firebase-admin` (`verifyIdToken(token, true)`), validates `email_verified` and the `@hbplus.fit` domain, and syncs the user profile in Firestore (`users/{uid}`).
  - Client-supplied `role`, `isAdmin`, or `permissions` fields are explicitly rejected (`403`).
  - `firestore.rules` blocks all client-side writes to `/users/{userId}`, ensuring users can never assign themselves admin permissions.
- **Protected Routes**: `AppNavigator` mounts the `Dashboard` screen only when `AuthContext` confirms both Firebase authentication and server-side session verification.

## Project Structure

```text
hpplus-auth/
├── App.tsx
├── app.json
├── firestore.rules
├── .env.example
├── src/
│   ├── __tests__/
│   │   └── domainValidation.test.ts
│   ├── components/
│   │   ├── BrandWordmark.tsx
│   │   ├── ErrorBanner.tsx
│   │   ├── LoadingView.tsx
│   │   ├── PrimaryButton.tsx
│   │   ├── ProfileField.tsx
│   │   └── UserAvatar.tsx
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── navigation/
│   │   └── AppNavigator.tsx
│   ├── screens/
│   │   ├── DashboardScreen.tsx
│   │   └── LoginScreen.tsx
│   ├── services/
│   │   ├── authService.ts
│   │   ├── backendApi.ts
│   │   └── firebase.ts
│   ├── theme/
│   │   └── tokens.ts
│   ├── types/
│   │   └── auth.ts
│   └── utilities/
│       ├── domainValidation.ts
│       ├── errorMessages.ts
│       └── responsive.ts
└── backend/
    ├── .env.example
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── __tests__/
        │   └── authVerification.test.ts
        ├── middleware/
        │   └── verifyToken.ts
        ├── services/
        │   ├── firebaseAdmin.ts
        │   └── userProfileService.ts
        ├── utils/
        │   └── domainValidation.ts
        ├── app.ts
        └── index.ts
```

## Prerequisites

- Node.js 20+ and npm
- Firebase project: **`hbplus-auth-8c35e`** (with **Google** sign-in enabled)
- Expo Go app (for mobile device testing) or Android Studio / Xcode

## Firebase Setup (`hbplus-auth-8c35e`)

### 1. Configure Firebase Web Credentials

1. Open [Firebase Console](https://console.firebase.google.com/) and select **`hbplus-auth-8c35e`**.
2. Go to **Project settings** (gear icon) -> **General** -> **Your apps**.
3. If you have not registered a Web app yet, click **Add app** (`</>`) and register one.
4. Copy `.env.example` to `.env` in the project root and fill in the `firebaseConfig` values:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=hbplus-auth-8c35e.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=hbplus-auth-8c35e
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=hbplus-auth-8c35e.firebasestorage.app
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...

EXPO_PUBLIC_API_URL=http://localhost:4000
```

5. In **Authentication** -> **Settings** -> **Authorized domains**, confirm `localhost` is listed for local web testing.

### 2. Enable Cloud Firestore & Deploy Security Rules

1. In Firebase Console, open **Build** -> **Firestore Database** and click **Create database** (Standard edition, Production mode).
2. Copy the contents of [`firestore.rules`](./firestore.rules) into the **Rules** tab and click **Publish** (or deploy with `firebase deploy --only firestore:rules`).

### 3. Configure the Trusted Verification Backend

1. In Firebase Console, go to **Project settings** -> **Service accounts** -> **Generate new private key**.
2. Save the downloaded JSON file as `backend/service-account.json` (gitignored).
3. Copy `backend/.env.example` to `backend/.env`:

```env
PORT=4000
FIREBASE_PROJECT_ID=hbplus-auth-8c35e
GOOGLE_APPLICATION_CREDENTIALS=./service-account.json
CORS_ORIGIN=http://localhost:8081,http://localhost:19006
```

### 4. (Optional) Configure Android & iOS Native Google OAuth

For native Android and iOS builds/Expo Go via `expo-auth-session`:

1. Open [Google Cloud Console -> APIs & Services -> Credentials](https://console.cloud.google.com/apis/credentials?project=hbplus-auth-8c35e).
2. Copy the **Web client ID** (`EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`), and create **Android** (`fit.hbplus.auth` with your SHA-1) and **iOS** (`fit.hbplus.auth`) OAuth 2.0 Client IDs.
3. Add them to `.env`:

```env
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=...
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=...
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=...
```

> Note: On a physical phone running Expo Go, set `EXPO_PUBLIC_API_URL` in `.env` to your machine's LAN IP (for example, `http://192.168.1.50:4000`) instead of `localhost`.

## Installation & Running

### Install Dependencies

```bash
npm install
cd backend && npm install
```

### 1. Start the Trusted Verification Backend

```bash
cd backend
npm run dev
```

Verify it is running at `http://localhost:4000/api/health`.

### 2. Start the Expo App

In a second terminal from the repository root:

```bash
# Web (React Native Web)
npm run web

# Android
npm run android

# iOS
npm run ios
```

## Verification & Tests

Run frontend and backend TypeScript checks and unit tests:

```bash
# Frontend typecheck & unit tests
npm run typecheck
npm test

# Backend typecheck, build & unit tests
cd backend
npm run typecheck
npm test
npm run build
```

## Troubleshooting

- **Windows OneDrive `EINVAL: readlink` during Metro bundling**: If your workspace is inside a OneDrive-synced folder, OneDrive may convert idle files in `node_modules` into cloud placeholders. Right-click the project folder in File Explorer and select **Always keep on this device** so `node_modules` stays materialized locally.
