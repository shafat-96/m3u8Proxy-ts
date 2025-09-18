import type { Request, Response } from 'express';
import http from 'node:http';
import https from 'node:https';
import { generateHeadersForDomain } from '../utils/domainTemplates.js';

const MAX_REDIRECTS = 5;

function makeRequest(
  targetUrl: string,
  headers: Record<string, string>,
  req: Request,
  res: Response,
  redirectCount: number
) {
  if (redirectCount > MAX_REDIRECTS) {
    if (!res.headersSent) res.writeHead(502);
    return res.end('Too many redirects');
  }

  const urlObj = new URL(targetUrl);
  const isHttps = urlObj.protocol === 'https:';
  const baseHeaders = generateHeadersForDomain(urlObj, headers);

  // Forward Range requests for byte serving
  const rangeHeader = req.headers['range'];
  const mergedHeaders: Record<string, string> = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:137.0) Gecko/20100101 Firefox/137.0',
    Accept: '*/*',
    ...baseHeaders,
  };
  if (typeof rangeHeader === 'string') {
    mergedHeaders.Range = rangeHeader;
  }

  const options: https.RequestOptions & http.RequestOptions = {
    hostname: urlObj.hostname,
    port: urlObj.port ? Number(urlObj.port) : (isHttps ? 443 : 80),
    path: urlObj.pathname + urlObj.search,
    method: 'GET',
    headers: mergedHeaders,
  };

  const client = isHttps ? https : http;

  const upstreamReq = client.request(options, (upstreamRes) => {
    // Handle redirects (3xx with Location)
    const status = upstreamRes.statusCode || 0;
    const location = upstreamRes.headers.location;
    if (
      (status === 301 || status === 302 || status === 303 || status === 307 || status === 308) &&
      location
    ) {
      upstreamRes.resume(); // discard body
      const nextUrl = new URL(location, `${urlObj.protocol}//${urlObj.host}`).toString();
      return makeRequest(nextUrl, headers, req, res, redirectCount + 1);
    }

    // Always advertise MP4 with byte serving
    const responseHeaders = {
      ...upstreamRes.headers,
      'content-type': upstreamRes.headers['content-type'] || 'video/mp4',
      'accept-ranges': upstreamRes.headers['accept-ranges'] || 'bytes',
      'content-disposition': upstreamRes.headers['content-disposition'] || 'inline',
    } as Record<string, number | string | string[]>;

    if (!res.headersSent) {
      res.writeHead(status || 200, responseHeaders as any);
    }

    upstreamRes.pipe(res, { end: true });
  });

  upstreamReq.on('error', (e: any) => {
    if (!res.headersSent) {
      res.writeHead(500);
    }
    res.end(e?.message || 'Upstream request error');
  });

  upstreamReq.end();
}

export function streamMp4(targetUrl: string, headers: Record<string, string>, req: Request, res: Response) {
  makeRequest(targetUrl, headers, req, res, 0);
}
