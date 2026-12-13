import { rateLimit } from 'express-rate-limit';
import { digest } from '../utils/crypto.ts';
// Limit expensive password operations separately from session reads.
export const throttle = rateLimit({
  windowMs: 15 * 60000,
  limit: 12,
  keyGenerator: (req) =>
    digest(
      String(req.account?.owner || req.body?.email || req.body?.code || '')
        .trim()
        .toLowerCase()
    ),
  message: { error: 'Too many attempts. Try again in 15 minutes.' }
});
