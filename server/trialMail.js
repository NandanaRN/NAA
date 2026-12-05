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

  const rows = [
    ['Name', enquiry.fullName],
    ['Phone', enquiry.phone],
    ['Email', enquiry.email || '—'],
    ['Preferred trial date', enquiry.trialDate],
    ['Art form', enquiry.artForm || '—'],
    ['Experience', enquiry.experience || '—'],
    ['Message / batch', enquiry.message || '—'],
  ];

  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const html = `<h2>New trial enquiry</h2><table cellpadding="6">${rows
    .map(([k, v]) => `<tr><td><b>${k}</b></td><td>${escapeHtml(v).replace(/\n/g, '<br>')}</td></tr>`)
    .join('')}</table>`;

  const response = await fetch(RESEND_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.ENQUIRY_FROM_EMAIL || 'NAA Website <onboarding@resend.dev>',
      to: [process.env.ENQUIRY_TO_EMAIL || DEFAULT_TO],
      ...(enquiry.email ? { reply_to: enquiry.email } : {}),
      subject: `Trial enquiry: ${enquiry.fullName} (${enquiry.trialDate})`,
      text,
      html,
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend responded ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }
};
