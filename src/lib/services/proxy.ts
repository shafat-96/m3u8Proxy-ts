import type { Response } from 'express';
import http from 'node:http';
import https from 'node:https';
import { generateHeadersForDomain } from '../utils/domainTemplates.js';

export async function streamProxy(targetUrl: string, headers: Record<string, string>, res: Response) {
  const urlObj = new URL(targetUrl);
  const isHttps = urlObj.protocol === 'https:';
  const finalHeaders = generateHeadersForDomain(urlObj, headers);

  const options: https.RequestOptions & http.RequestOptions = {
    hostname: urlObj.hostname,
    port: urlObj.port ? Number(urlObj.port) : (isHttps ? 443 : 80),
    path: urlObj.pathname + urlObj.search,
    method: 'GET',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:137.0) Gecko/20100101 Firefox/137.0',
      ...finalHeaders,
    },
  };

  const client = isHttps ? https : http;

  const proxyReq = client.request(options, (r) => {
    // Ensure a content-type suitable for TS segments if not provided
    if (!r.headers['content-type']) {
      r.headers['content-type'] = 'video/mp2t';
    }
    if (!res.headersSent) {
      res.writeHead(r.statusCode ?? 200, r.headers as any);
    }
    r.pipe(res, { end: true });
  });

  proxyReq.on('error', (e: any) => {
    if (!res.headersSent) {
      res.writeHead(500);
    }
    res.end(e?.message || 'Upstream request error');
  });

  proxyReq.end();
}
