// Shared helpers for the Vercel functions. Files starting with "_" are not turned into routes.
import { createHash, timingSafeEqual } from 'node:crypto';

export const DOMAIN = 'laetixtechnologies.com';
export const DEFAULT_FROM = process.env.RESEND_FROM || `Philip at LAETIX <info@${DOMAIN}>`;
export const INBOX = process.env.CONTACT_INBOX || `info@${DOMAIN}`;
export const EMAIL_RE = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/;

/** Constant-time comparison so the password cannot be guessed one character at a time. */
export function samePassword(given, expected) {
  const a = createHash('sha256').update(String(given)).digest();
  const b = createHash('sha256').update(String(expected)).digest();
  return timingSafeEqual(a, b);
}

/** Only addresses on our own domain may be used as the sender. */
export function safeFrom(from) {
  const m = String(from || '').match(/<([^>]+)>$/) || [null, String(from || '')];
  const address = m[1].trim().toLowerCase();
  return address.endsWith(`@${DOMAIN}`) && EMAIL_RE.test(address) ? String(from).trim() : DEFAULT_FROM;
}

/** Send 1 to 100 emails in one call through Resend's batch API. */
export async function resendBatch(emails) {
  const res = await fetch('https://api.resend.com/emails/batch', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(emails),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
