// Shared helpers for the weekly scenario email. No npm packages are needed.
//
// Environment variables, set in Netlify (never in this repo):
//   RESEND_API_KEY     full-access key for the Resend account
//   RESEND_SEGMENT_ID  the segment the weekly email is sent to
//   RESEND_TOPIC_ID    the topic readers unsubscribe from
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const FROM = 'Dental Compliance by Dental Amplify <support@dentalamplify.com>';
export const REPLY_TO = 'support@dentalamplify.com';
const LINK_LIFETIME_HOURS = 72;

export function settings() {
  const { RESEND_API_KEY: apiKey, RESEND_SEGMENT_ID: segmentId, RESEND_TOPIC_ID: topicId } = process.env;
  return apiKey && segmentId && topicId ? { apiKey, segmentId, topicId } : null;
}

export function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

export function cleanEmail(value) {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return email.length <= 254 && /^[^\s@<>"',;:\\()[\]]+@[^\s@<>"',;:\\()[\]]+\.[a-z0-9-]{2,}$/.test(email)
    ? email
    : null;
}

export async function resend(apiKey, method, path, body, headers = {}) {
  return fetch('https://api.resend.com' + path, {
    method,
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

// The signing key is derived from the API key, so there is one secret to look
// after. Replacing the API key only cancels confirmation links not yet used.
function sign(payload, apiKey) {
  const key = createHash('sha256').update('newsletter-confirm:' + apiKey).digest();
  return createHmac('sha256', key).update(payload).digest('base64url');
}

export function currentHour(now = Date.now()) {
  return Math.floor(now / 3600000);
}

export function makeToken(email, apiKey, hour = currentHour()) {
  const payload = Buffer.from(JSON.stringify([email, hour])).toString('base64url');
  return `${payload}.${sign(payload, apiKey)}`;
}

export function readToken(token, apiKey, hour = currentHour()) {
  const [payload, signature, extra] = typeof token === 'string' ? token.split('.') : [];
  if (!payload || !signature || extra !== undefined) return null;
  const given = Buffer.from(signature);
  const expected = Buffer.from(sign(payload, apiKey));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  const [email, issued] = JSON.parse(Buffer.from(payload, 'base64url').toString());
  return hour - issued <= LINK_LIFETIME_HOURS ? email : null;
}
