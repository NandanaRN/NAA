import express from 'express';

export const createApiRouter = () => {
  const router = express.Router();
  router.get('/health', (_request, response) => {
    response.json({ status: 'ok' });
  });
  return router;
};
