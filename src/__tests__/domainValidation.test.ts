import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isAllowedDomainEmail,
  normalizeEmail,
  RESTRICTED_DOMAIN_ERROR,
} from '../utilities/domainValidation';
import { mapAuthErrorMessage } from '../utilities/errorMessages';

test('RESTRICTED_DOMAIN_ERROR matches the exact required copy', () => {
  assert.equal(
    RESTRICTED_DOMAIN_ERROR,
    'Access restricted. Please login using your official domain email.',
  );
});

test('isAllowedDomainEmail validates @hbplus.fit case-insensitively', () => {
  assert.equal(isAllowedDomainEmail('alex@hbplus.fit'), true);
  assert.equal(isAllowedDomainEmail('ALEX@HBPLUS.FIT'), true);
  assert.equal(isAllowedDomainEmail('  User.Name@HbPlus.Fit  '), true);
});

test('isAllowedDomainEmail rejects non-@hbplus.fit and malformed emails', () => {
  assert.equal(isAllowedDomainEmail('alex@gmail.com'), false);
  assert.equal(isAllowedDomainEmail('alex@hbplus.com'), false);
  assert.equal(isAllowedDomainEmail('alex@fake-hbplus.fit'), false);
  assert.equal(isAllowedDomainEmail('alex@sub.hbplus.fit'), false);
  assert.equal(isAllowedDomainEmail('alex@hbplus.fit.evil.com'), false);
  assert.equal(isAllowedDomainEmail('@hbplus.fit'), false);
  assert.equal(isAllowedDomainEmail('alex@'), false);
  assert.equal(isAllowedDomainEmail(''), false);
  assert.equal(isAllowedDomainEmail(undefined), false);
  assert.equal(isAllowedDomainEmail(null), false);
});

test('normalizeEmail trims and lowercases email addresses', () => {
  assert.equal(normalizeEmail('  User@HBPLUS.FIT '), 'user@hbplus.fit');
  assert.equal(normalizeEmail(null), '');
});

test('mapAuthErrorMessage preserves restricted domain error and maps Firebase codes', () => {
  assert.equal(
    mapAuthErrorMessage(new Error(RESTRICTED_DOMAIN_ERROR)),
    RESTRICTED_DOMAIN_ERROR,
  );
  assert.equal(
    mapAuthErrorMessage({ code: 'auth/popup-closed-by-user' }),
    'Sign-in was cancelled before completion.',
  );
  assert.equal(
    mapAuthErrorMessage({ code: 'auth/network-request-failed' }),
    'Network error while contacting authentication services. Check your connection and try again.',
  );
  assert.equal(
    mapAuthErrorMessage({ code: 'auth/unauthorized-domain' }),
    'This domain is not authorized for Firebase Authentication. Add it under Authentication -> Settings -> Authorized domains.',
  );
});
