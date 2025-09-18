import { Router } from 'express';
import { parseHeadersParam } from '../utils/headers.js';
import { setCorsHeaders } from '../utils/corsHeaders.js';
import { fetchAndRewriteM3U8 } from '../services/m3u8.js';
import { streamProxy } from '../services/proxy.js';

const router = Router();

// GET /proxy
router.get('/proxy', async (req, res) => {
  const targetUrl = req.query.url as string | undefined;
  const headers = parseHeadersParam((req.query.headers as string | undefined) || undefined);

  if (!targetUrl) {
    return res.status(400).send('URL is required');
  }

  try {
    const rewritten = await fetchAndRewriteM3U8(targetUrl, headers);
    setCorsHeaders(res);
    res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
    return res.status(200).send(rewritten);
  } catch (err: any) {
    return res.status(500).send(err?.message || 'Internal Server Error');
  }
});

// GET /ts-proxy
router.get('/ts-proxy', async (req, res) => {
  const targetUrl = req.query.url as string | undefined;
  const headers = parseHeadersParam((req.query.headers as string | undefined) || undefined);

  if (!targetUrl) {
    return res.status(400).send('URL is required');
  }

  try {
    res.setHeader('Content-Type', 'video/mp2t');
    setCorsHeaders(res);
    await streamProxy(targetUrl, headers, res);
  } catch (err: any) {
    if (!res.headersSent) {
      return res.status(500).send(err?.message || 'Internal Server Error');
    }
  }
});

export default router;
