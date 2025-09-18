import { Router } from 'express';
import { parseHeadersParam } from '../utils/headers.js';
import { setCorsHeaders } from '../utils/corsHeaders.js';
import { streamMp4 } from '../services/mp4.js';

const router = Router();

// GET /mp4-proxy?url=
router.get('/mp4-proxy', async (req, res) => {
  const targetUrl = req.query.url as string | undefined;
  const headers = parseHeadersParam((req.query.headers as string | undefined) || undefined);

  if (!targetUrl) {
    return res.status(400).send('URL is required');
  }

  try {
    setCorsHeaders(res);
    await streamMp4(targetUrl, headers, req, res);
  } catch (err: any) {
    if (!res.headersSent) {
      return res.status(500).send(err?.message || 'Internal Server Error');
    }
  }
});

export default router;
