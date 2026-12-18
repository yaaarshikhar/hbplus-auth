import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { createApp } from '../app.js';
import type { TokenVerifier } from '../middleware/verifyToken.js';
import type { StoredUserProfile, UserProfileStore } from '../services/userProfileService.js';
import { isAllowedDomainEmail, RESTRICTED_DOMAIN_ERROR } from '../utils/domainValidation.js';

function makeDecodedToken(overrides: Partial<DecodedIdToken>): DecodedIdToken {
  return {
    aud: 'hbplus-auth-8c35e',
    auth_time: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
    iat: Math.floor(Date.now() / 1000),
    iss: 'https://securetoken.google.com/hbplus-auth-8c35e',
    sub: 'user-123',
    uid: 'user-123',
    email: 'alex@hbplus.fit',
    email_verified: true,
    name: 'Alex Morgan',
    picture: 'https://example.com/avatar.png',
    firebase: {
      identities: { 'google.com': ['100'] },
      sign_in_provider: 'google.com',
    },
    ...overrides,
  } as DecodedIdToken;
}

async function withServer(
  verifier: TokenVerifier | null,
  profileStore: UserProfileStore | null,
  run: (baseUrl: string) => Promise<void>,
) {
  const app = createApp({
    getVerifier: () => verifier,
    getProfileStore: () => profileStore,
    projectId: 'hbplus-auth-8c35e',
  });

  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  const { port } = server.address() as AddressInfo;
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
}

test('domain validation enforces @hbplus.fit case-insensitively and rejects spoofed domains', () => {
  assert.equal(isAllowedDomainEmail('employee@hbplus.fit'), true);
  assert.equal(isAllowedDomainEmail('Employee@HBPLUS.FIT'), true);
  assert.equal(isAllowedDomainEmail('  dev@HbPlus.Fit '), true);

  assert.equal(isAllowedDomainEmail('user@gmail.com'), false);
  assert.equal(isAllowedDomainEmail('user@not-hbplus.fit'), false);
  assert.equal(isAllowedDomainEmail('user@sub.hbplus.fit'), false);
  assert.equal(isAllowedDomainEmail('@hbplus.fit'), false);
  assert.equal(isAllowedDomainEmail(''), false);
  assert.equal(isAllowedDomainEmail(null), false);
});

test('POST /api/auth/verify rejects missing authorization token with 401', async () => {
  const mockVerifier: TokenVerifier = {
    verifyIdToken: async () => makeDecodedToken({}),
  };
  const mockStore: UserProfileStore = {
    syncVerifiedUser: async (claims) => ({ ...claims, role: 'member', lastLoginAt: 'now' }),
  };

  await withServer(mockVerifier, mockStore, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/auth/verify`, { method: 'POST' });
    assert.equal(res.status, 401);
  });
});

test('POST /api/auth/verify rejects non-@hbplus.fit emails with exact restriction message and revokes refresh tokens', async () => {
  const revokedUids: string[] = [];
  const mockVerifier: TokenVerifier = {
    verifyIdToken: async () =>
      makeDecodedToken({ uid: 'unauthorized-uid', email: 'outsider@gmail.com' }),
    revokeRefreshTokens: async (uid) => {
      revokedUids.push(uid);
    },
  };
  const mockStore: UserProfileStore = {
    syncVerifiedUser: async (claims) => ({ ...claims, role: 'member', lastLoginAt: 'now' }),
  };

  await withServer(mockVerifier, mockStore, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/auth/verify`, {
      method: 'POST',
      headers: { Authorization: 'Bearer fake-token' },
    });
    const body = (await res.json()) as { error: string; code: string };
    assert.equal(res.status, 403);
    assert.equal(body.error, RESTRICTED_DOMAIN_ERROR);
    assert.equal(body.code, 'DOMAIN_RESTRICTED');
    assert.deepEqual(revokedUids, ['unauthorized-uid']);
  });
});

test('POST /api/auth/verify blocks client attempts to assign admin role or permissions', async () => {
  const mockVerifier: TokenVerifier = {
    verifyIdToken: async () => makeDecodedToken({ email: 'member@hbplus.fit' }),
  };
  const mockStore: UserProfileStore = {
    syncVerifiedUser: async (claims) => ({ ...claims, role: 'member', lastLoginAt: 'now' }),
  };

  await withServer(mockVerifier, mockStore, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/auth/verify`, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer valid-token',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ role: 'admin', isAdmin: true }),
    });
    assert.equal(res.status, 403);
  });
});

test('POST /api/auth/verify accepts case-insensitive @HBPLUS.FIT email and assigns default member role', async () => {
  const mockVerifier: TokenVerifier = {
    verifyIdToken: async () =>
      makeDecodedToken({
        uid: 'hb-uid-1',
        email: 'Taylor.Swift@HBPLUS.FIT',
        name: 'Taylor',
      }),
  };

  let syncedProfile: StoredUserProfile | null = null;
  const mockStore: UserProfileStore = {
    syncVerifiedUser: async (claims) => {
      syncedProfile = {
        ...claims,
        role: 'member',
        lastLoginAt: '2026-12-18T00:00:00.000Z',
      };
      return syncedProfile;
    },
  };

  await withServer(mockVerifier, mockStore, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/auth/verify`, {
      method: 'POST',
      headers: { Authorization: 'Bearer valid-token' },
    });
    const body = (await res.json()) as { verified: boolean; user: StoredUserProfile };
    assert.equal(res.status, 200);
    assert.equal(body.verified, true);
    assert.equal(body.user.email, 'taylor.swift@hbplus.fit');
    assert.equal(body.user.role, 'member');
  });
});
