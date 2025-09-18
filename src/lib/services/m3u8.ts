import { buildProxiedUrl } from '../utils/headers.js';
import { generateHeadersForDomain } from '../utils/domainTemplates.js';

export async function fetchAndRewriteM3U8(targetUrl: string, headers: Record<string, string>): Promise<string> {
  const urlObj = new URL(targetUrl);
  const finalHeaders = generateHeadersForDomain(urlObj, headers);
  const resp = await (globalThis as any).fetch(targetUrl, { headers: finalHeaders });
  if (!resp.ok) {
    throw new Error(`Failed to fetch the m3u8 file (status ${resp.status})`);
  }

  let m3u8 = await resp.text();
  // Remove alternate audio tracks
  m3u8 = m3u8
    .split('\n')
    .filter((line: string) => !line.startsWith('#EXT-X-MEDIA:TYPE=AUDIO'))
    .join('\n');

  const lines = m3u8.split('\n');
  const newLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith('#')) {
      if (line.startsWith('#EXT-X-KEY:')) {
        const regex = /https?:\/\/[^\""\s]+/g;
        const match = regex.exec(line);
        const keyUrl = match?.[0] ?? '';
        if (keyUrl) {
          const proxied = buildProxiedUrl('/ts-proxy', keyUrl, headers);
          newLines.push(line.replace(keyUrl, proxied));
        } else {
          newLines.push(line);
        }
      } else {
        newLines.push(line);
      }
    } else if (line.trim().length === 0) {
      newLines.push(line);
    } else {
      const absolute = new URL(line, targetUrl).href;
      if (/\.m3u8(\?.*)?$/i.test(line)) {
        newLines.push(buildProxiedUrl('/proxy', absolute, headers));
      } else {
        newLines.push(buildProxiedUrl('/ts-proxy', absolute, headers));
      }
    }
  }

  return newLines.join('\n');
}
