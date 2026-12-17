import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { inviteRoutes } from './routes/invites.js';

export function createApp(database) {
  const app = express();
  app.disable('x-powered-by');
  if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));
  app.use(
    helmet({
      referrerPolicy: { policy: 'no-referrer' },
      contentSecurityPolicy: {
        directives: {
          'upgrade-insecure-requests': process.env.NODE_ENV === 'production' ? [] : null,
        },
      },
    }),
  );
  app.use((_req, res, next) => {
    res.set('X-Robots-Tag', 'noindex, nofollow');
    next();
  });
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use(
    '/api',
    rateLimit({
      windowMs: 60_000,
      limit: 120,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: { message: 'ลองใหม่อีกครั้งในอีกสักครู่นะ' },
    }),
  );
  app.use('/api', (req, res, next) => {
    if (req.method === 'POST' && req.headers.origin) {
      const allowed = process.env.PUBLIC_ORIGIN || `${req.protocol}://${req.get('host')}`;
      if (req.headers.origin !== allowed)
        return res.status(403).json({ message: 'ไม่อนุญาตคำขอจากเว็บไซต์อื่น' });
    }
    next();
  });
  app.use(express.json({ limit: '8kb' }));
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/invites', inviteRoutes(database));
  app.use('/api', (_req, res) => res.status(404).json({ message: 'ไม่พบ API ที่เรียก' }));
  const dist = fileURLToPath(new URL('../dist/', import.meta.url));
  if (existsSync(dist)) {
    app.use(express.static(dist, { index: false }));
    app.get('/', (_req, res) => res.sendFile(`${dist}/index.html`));
  }
  app.use((error, _req, res, _next) => {
    const status = error.status === 413 ? 413 : error instanceof SyntaxError ? 400 : 500;
    if (status === 500) console.error('Request failed:', error.message);
    res
      .status(status)
      .json({
        message: status === 500 ? 'บันทึกไม่สำเร็จ ลองอีกครั้งนะ' : 'รูปแบบข้อมูลไม่ถูกต้องหรือมีขนาดใหญ่เกินไป',
      });
  });
  return app;
}
