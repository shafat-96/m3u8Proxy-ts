import type { CorsOptions } from 'cors';
import { ALLOWED_ORIGINS } from './env.js';

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // allow server-to-server
    if (ALLOWED_ORIGINS.includes('*') || ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`The origin "${origin}" is not allowed.`));
  },
  credentials: false,
};
