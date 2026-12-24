import express from 'express';
import { fileURLToPath } from 'node:url';
import { createStore } from './store.js';

function parseDestination(value) {
  if (typeof value !== 'string') return null;
  const input = value.trim();
  if (!/^https?:\/\/[^/\\?#]/i.test(input) || /[\s\\]/.test(input)) return null;
  try {
    const url = new URL(input);
    return url.username || url.password ? null : url;
  } catch {
    return null;
  }
}

export function createApp({ baseUrl = process.env.BASE_URL } = {}) {
  const app = express();
  const store = createStore();
  const origin = baseUrl && parseDestination(baseUrl)?.origin;
  if (baseUrl && !origin) throw new Error('Invalid BASE_URL');

  app.disable('x-powered-by');
  app.post('/api/links', express.json({ limit: '16kb' }), (req, res) => {
    const url = parseDestination(req.body?.url);
    if (!url) {
      return res.status(400).json({ error: 'Enter a valid HTTP or HTTPS URL without credentials.' });
    }
    const data = store.create(url.href, origin || req.protocol + '://' + req.get('host'));
    res.status(201).json({ data });
  });

  app.get('/api/links/:code', (req, res) => {
    const data = store.get(req.params.code);
    if (!data) return res.status(404).json({ error: 'Link not found.' });
    res.set('Cache-Control', 'no-store').json({ data });
  });

  app.get('/s/:code', (req, res) => {
    const link = store.get(req.params.code);
    if (!link) return res.status(404).json({ error: 'Link not found.' });
    if (req.method === 'GET') link.clicks++;
    res.set('Cache-Control', 'no-store').redirect(302, link.url);
  });

  app.use(express.static(fileURLToPath(new URL('../../web/dist/', import.meta.url))));
  app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.status >= 400 && err.status < 500) {
      return res.status(err.status).json({ error: 'Invalid request.' });
    }
    res.status(500).json({ error: 'Internal server error.' });
  });
  return app;
}
