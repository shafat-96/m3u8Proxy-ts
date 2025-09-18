import dotenv from 'dotenv';

dotenv.config();

export const HOST = process.env.HOST || '0.0.0.0';
export const PORT = parseInt(process.env.PORT || '3000', 10);
export const PUBLIC_URL = (process.env.PUBLIC_URL || '').replace(/\/$/, '');
export const ALLOWED_ORIGINS: string[] = (process.env.ALLOWED_ORIGINS || '*')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
