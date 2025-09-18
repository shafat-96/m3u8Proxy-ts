import { PUBLIC_URL } from '../env.js';

export function parseHeadersParam(param?: string | null): Record<string, string> {
  if (!param) return {};
  try {
    const obj = JSON.parse(param);
    if (obj && typeof obj === 'object') return obj as Record<string, string>;
  } catch {
    // ignore
  }
  return {};
}

export function buildProxiedUrl(
  path: '/proxy' | '/ts-proxy',
  url: string,
  headers: Record<string, string>
): string {
  const base = PUBLIC_URL || '';
  const query = new URLSearchParams({ url, headers: JSON.stringify(headers) });
  return `${base}${path}?${query.toString()}`;
}
