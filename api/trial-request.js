import { parseEnquiry, sendEnquiryEmail } from '../server/trialMail.js';

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed.' });
  }
  const { enquiry, error } = parseEnquiry(request.body);
  if (error) return response.status(400).json({ error });
  try {
    await sendEnquiryEmail(enquiry);
    return response.status(200).json({ ok: true });
  } catch (err) {
    console.error('Trial enquiry email failed:', err);
    return response.status(502).json({ error: 'Could not send the enquiry email.' });
  }
}
