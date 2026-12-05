// Shared by the Express server (npm start) and the Vercel function (api/trial-request.js).
// Sends the enquiry to the academy inbox through Resend's REST API.

const RESEND_URL = 'https://api.resend.com/emails';
const DEFAULT_TO = 'natyakshetraartsacademy.naa@gmail.com';

const clean = (value, max) =>
  typeof value === 'string' ? value.replace(/[\r\n]+/g, ' ').trim().slice(0, max) : '';

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const parseEnquiry = (body) => {
  const data = body && typeof body === 'object' ? body : {};
  const enquiry = {
    fullName: clean(data.fullName, 120),
    phone: clean(data.phone, 25),
    email: clean(data.email, 254),
    trialDate: clean(data.trialDate, 10),
    artForm: clean(data.artForm, 80),
    experience: clean(data.experience, 40),
    message: typeof data.message === 'string' ? data.message.trim().slice(0, 2000) : '',
  };
  if (data.website) return { error: 'Rejected.' }; // honeypot
  if (!enquiry.fullName) return { error: 'Full name is required.' };
  if (!/^[+\d][\d\s-]{6,}$/.test(enquiry.phone)) return { error: 'A valid phone number is required.' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(enquiry.trialDate)) return { error: 'A valid trial date is required.' };
  if (enquiry.email && !/^[^@\s]+@[^@\s]+$/.test(enquiry.email)) return { error: 'Email is not valid.' };
  return { enquiry };
};

export const sendEnquiryEmail = async (enquiry) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error('RESEND_API_KEY is not configured.');

  const prettyDate = (() => {
    const d = new Date(`${enquiry.trialDate}T00:00:00`);
    return Number.isNaN(d.getTime())
      ? enquiry.trialDate
      : d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  })();
  const waNumber = enquiry.phone.replace(/\D/g, '');
  const e = (v) => escapeHtml(v || '');

  const text = [
    'NEW TRIAL CLASS ENQUIRY - Natyakshetra Arts Academy',
    '',
    `Name: ${enquiry.fullName}`,
    `Phone: ${enquiry.phone}`,
    `Email: ${enquiry.email || 'Not provided'}`,
    '',
    `Art form: ${enquiry.artForm || 'Not specified'}`,
    `Experience: ${enquiry.experience || 'Not specified'}`,
    `Preferred trial date: ${prettyDate}`,
    '',
    `Message: ${enquiry.message || 'None'}`,
    '',
    'Reply to this email to answer the enquirer directly.',
  ].join('\n');

  const row = (label, valueHtml) =>
    `<tr><td style="padding:10px 0;width:140px;color:#8a6d3b;font-size:12px;text-transform:uppercase;letter-spacing:.6px;vertical-align:top;border-bottom:1px solid #f0e6d2">${label}</td>` +
    `<td style="padding:10px 0;color:#2b2118;font-size:15px;border-bottom:1px solid #f0e6d2">${valueHtml}</td></tr>`;
  const none = '<span style="color:#aaa">Not provided</span>';
  const button = (href, label, bg) =>
    `<a href="${href}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;background:${bg};color:#fff;text-decoration:none;border-radius:6px;font-size:14px;font-weight:600">${label}</a>`;

  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#faf5ea;font-family:Segoe UI,Helvetica,Arial,sans-serif">
<table role="presentation" align="center" width="100%" style="max-width:560px;background:#fff;border-radius:10px;overflow:hidden;border:1px solid #ecdcb8">
<tr><td style="background:#7a1f2b;padding:22px 28px">
<div style="color:#f3d9a0;font-size:12px;letter-spacing:1.5px;text-transform:uppercase">Natyakshetra Arts Academy</div>
<div style="color:#fff;font-size:22px;font-weight:600;margin-top:4px">New trial class enquiry</div></td></tr>
<tr><td style="padding:24px 28px 8px">
<div style="font-size:18px;color:#2b2118;font-weight:600">${e(enquiry.fullName)}</div>
<div style="font-size:14px;color:#6b5b48;margin-top:2px">wants to book a trial${enquiry.artForm ? ` for <b>${e(enquiry.artForm)}</b>` : ''} on <b>${e(prettyDate)}</b></div></td></tr>
<tr><td style="padding:8px 28px 4px"><table role="presentation" width="100%" style="border-collapse:collapse">
${row('Phone', `<a href="tel:${e(enquiry.phone)}" style="color:#7a1f2b;text-decoration:none;font-weight:600">${e(enquiry.phone)}</a>`)}
${row('Email', enquiry.email ? `<a href="mailto:${e(enquiry.email)}" style="color:#7a1f2b">${e(enquiry.email)}</a>` : none)}
${row('Art form', e(enquiry.artForm) || none)}
${row('Experience', e(enquiry.experience) || none)}
${row('Trial date', e(prettyDate))}
${row('Message', e(enquiry.message).replace(/\n/g, '<br>') || none)}
</table></td></tr>
<tr><td style="padding:16px 28px 24px">
${button(`tel:${e(enquiry.phone)}`, 'Call', '#7a1f2b')}${waNumber ? button(`https://wa.me/${waNumber}`, 'WhatsApp', '#1f8a4c') : ''}${enquiry.email ? button(`mailto:${e(enquiry.email)}`, 'Email', '#8a6d3b') : ''}
</td></tr>
<tr><td style="padding:14px 28px;background:#faf5ea;color:#8a7a62;font-size:12px">Sent from the Natyakshetra website booking form. ${enquiry.email ? 'Hit Reply to answer the enquirer directly.' : ''}</td></tr>
</table></body></html>`;

  const response = await fetch(RESEND_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.ENQUIRY_FROM_EMAIL || 'NAA Website <onboarding@resend.dev>',
      to: [process.env.ENQUIRY_TO_EMAIL || DEFAULT_TO],
      ...(enquiry.email ? { reply_to: enquiry.email } : {}),
      subject: `New trial enquiry: ${enquiry.fullName}${enquiry.artForm ? ` - ${enquiry.artForm}` : ''}`,
      text,
      html,
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend responded ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }
};
