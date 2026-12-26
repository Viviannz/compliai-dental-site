// Step 2 of sign-up: adds a confirmed address to the weekly email.
// Called by the button on /newsletter-confirm, not by opening the link, because
// email security scanners open links by themselves.
import { json, readToken, resend, settings } from '../lib/newsletter.mjs';

export default async (req) => {
  const config = settings();
  if (!config) return json(503, { error: 'unavailable' });

  const body = await req.json().catch(() => null);
  const email = readToken(body?.token, config.apiKey);
  if (!email) return json(400, { error: 'link' });

  const { apiKey, segmentId, topicId } = config;
  const contact = '/contacts/' + encodeURIComponent(email);
  const optIn = [{ id: topicId, subscription: 'opt_in' }];
  const found = await resend(apiKey, 'GET', contact);
  const results = [];

  if (found.status === 404) {
    results.push(await resend(apiKey, 'POST', '/contacts', {
      email, unsubscribed: false, segments: [{ id: segmentId }], topics: optIn,
    }));
  } else if (found.ok) {
    // This person has opted out of every email from the account. Undoing that
    // would also restart other newsletters, so leave it for a person to sort out.
    if ((await found.json()).unsubscribed) return json(409, { error: 'unsubscribed' });
    results.push(await resend(apiKey, 'POST', `${contact}/segments/${segmentId}`));
    results.push(await resend(apiKey, 'PATCH', `${contact}/topics`, optIn));
  } else {
    results.push(found);
  }

  const failed = results.find((r) => !r.ok);
  if (failed) {
    console.error('Resend refused a newsletter confirmation:', failed.status);
    return json(502, { error: 'unavailable' });
  }
  return json(200, { ok: true });
};

export const config = { path: '/api/newsletter/confirm', method: 'POST' };
