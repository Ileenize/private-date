import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { validateInvite } from '../../shared/validation.js';

export function inviteRoutes(database) {
  const router = Router();
  router.post(
    '/',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 30,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: { message: 'สร้างนัดหลายครั้งแล้ว พักสักครู่แล้วลองใหม่นะ' },
    }),
    (req, res) => {
      if (!req.is('application/json'))
        return res.status(415).json({ message: 'ต้องส่งข้อมูลแบบ JSON' });
      const result = validateInvite(req.body);
      if (!result.valid)
        return res.status(400).json({ message: 'ตรวจสอบข้อมูลนัดหมายอีกครั้งนะ', errors: result.errors });
      const invite = { ...result.data, c: new Date().toISOString() };
      const token = database.create(invite);
      res.status(201).json({ token, invite });
    },
  );
  router.get('/:token', (req, res) => {
    const { token } = req.params;
    if (!/^[A-Za-z0-9_-]{43}$/.test(token))
      return res.status(404).json({ message: 'ไม่พบลิงก์นัดหมายนี้' });
    const invite = database.get(token);
    if (!invite) return res.status(404).json({ message: 'ไม่พบลิงก์นัดหมายนี้' });
    res.json({ invite });
  });
  return router;
}
