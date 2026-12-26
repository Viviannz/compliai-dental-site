// Step 1 of sign-up: emails a confirmation link. Nobody joins the list here.
import { FROM, REPLY_TO, cleanEmail, currentHour, json, makeToken, resend, settings } from '../lib/newsletter.mjs';
import { createHash } from 'node:crypto';

export default async (req) => {
  // JSON only, so another site cannot post to this with a plain form.
  if (!(req.headers.get('content-type') || '').startsWith('application/json')) {
    return json(415, { error: 'format' });
  }
  const body = await req.json().catch(() => null);
  const email = cleanEmail(body?.email);
  if (!email) return json(400, { error: 'email' });
  // Hidden field that people never see. Bots fill it in, so pretend it worked.
  if (body.website) return json(200, { ok: true });

  const config = settings();
  if (!config) {
    console.error('Newsletter sign-up is not configured: check the RESEND_ variables.');
    return json(503, { error: 'unavailable' });
  }

  // The token sits after the # so that it is not sent to servers or logged.
  const site = process.env.URL || 'https://dentalcompliance.app';
  const link = `${site}/newsletter-confirm#${makeToken(email, config.apiKey)}`;
  // Asking again within the hour gives an identical email, which Resend sends once.
  const key = createHash('sha256').update(`${email}:${currentHour()}`).digest('hex');

  const sent = await resend(config.apiKey, 'POST', '/emails', {
    from: FROM,
    to: [email],
    reply_to: REPLY_TO,
    subject: 'Confirm your free weekly compliance scenarios',
    text: `Please confirm that you want the free weekly dental AI compliance scenarios from Dental Amplify.

Confirm here: ${link}

The link works for three days. If you did not ask for this, ignore this email and you will not be added.

Dental Compliance, from Dr Vivian Onu-Nzegbulem, trading as Dental Amplify
support@dentalamplify.com`,
    html: `<!DOCTYPE html>
<html lang="en-GB"><body style="margin:0;padding:24px;background-color:#f5f5f7;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr><td align="center">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:520px;background-color:#ffffff;"><tr>
<td style="padding:36px 32px;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#1d1d1f;">
<h1 style="margin:0 0 14px;font-size:24px;line-height:1.25;">One click to confirm</h1>
<p style="margin:0 0 24px;">Please confirm that you want three dental AI compliance scenarios by email each week, free, from <b>Dental Amplify</b>.</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#0b7575" style="background-color:#0b7575;border-radius:24px;">
<a href="${link}" style="display:inline-block;padding:13px 28px;color:#ffffff;font-weight:600;text-decoration:none;">Yes, sign me up</a></td></tr></table>
<p style="margin:24px 0 0;font-size:14px;color:#6e6e73;">The link works for three days. If you did not ask for this, ignore this email and you will not be added.</p>
<p style="margin:16px 0 0;font-size:13px;color:#6e6e73;">Dental Compliance, from Dr Vivian Onu-Nzegbulem, trading as Dental Amplify<br>support@dentalamplify.com</p>
</td></tr></table></td></tr></table></body></html>`,
  }, { 'Idempotency-Key': `newsletter-confirm/${key}` });

  if (!sent.ok) {
    console.error('Resend refused the confirmation email:', sent.status);
    return json(502, { error: 'unavailable' });
  }
  return json(200, { ok: true });
};

export const config = {
  path: '/api/newsletter/subscribe',
  method: 'POST',
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
