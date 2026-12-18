export const ALLOWED_EMAIL_DOMAIN = '@hbplus.fit';

export const RESTRICTED_DOMAIN_ERROR =
  'Access restricted. Please login using your official domain email.';

const ALLOWED_EMAIL_PATTERN = /^[^\s@]+@hbplus\.fit$/i;

export function normalizeEmail(email: string | null | undefined): string {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function isAllowedDomainEmail(email: string | null | undefined): boolean {
  const normalized = normalizeEmail(email);
  if (!normalized) {
    return false;
  }
  return ALLOWED_EMAIL_PATTERN.test(normalized);
}
