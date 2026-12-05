import express from 'express';
import { parseEnquiry, sendEnquiryEmail } from './trialMail.js';

export const createApiRouter = () => {
  const router = express.Router();
  router.use(express.json({ limit: '20kb' }));
  router.get('/health', (_request, response) => {
    response.json({ status: 'ok' });
  });
  router.post('/trial-request', async (request, response) => {
    const { enquiry, error } = parseEnquiry(request.body);
    if (error) return response.status(400).json({ error });
    try {
      await sendEnquiryEmail(enquiry);
      response.json({ ok: true });
    } catch (err) {
      console.error('Trial enquiry email failed:', err);
      response.status(502).json({ error: 'Could not send the enquiry email.' });
    }
  });
  return router;
};
