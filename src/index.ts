import express from 'express';
import cors from 'cors';
import { HOST, PORT } from './lib/env.js';
import { corsOptions } from './lib/cors.js';
import routes from './lib/routes/m3u8.js';
import mp4Routes from './lib/routes/mp4.js';

const app = express();

// CORS setup
app.use(cors(corsOptions));

// Health route
app.get('/', (_req, res) => {
  res.status(200).send('M3U8 Proxy TS is running');
});

// Mount routes
app.use(routes);
app.use(mp4Routes);

app.listen(PORT, HOST, () => {
  // eslint-disable-next-line no-console
  console.log(`M3U8 Proxy TS listening on http://${HOST}:${PORT}`);
});
