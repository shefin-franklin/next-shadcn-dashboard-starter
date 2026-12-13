import type { RequestHandler, Response } from 'express';
import { authenticate, cookie } from '../services/session.ts';
export const unauthorized = (res: Response) =>
  res.status(401).json({ error: 'Please sign in again.' });
export const requireAccount: RequestHandler = async (req, res, next) => {
  const jwt = req.cookies[cookie];
  const account = typeof jwt === 'string' && (await authenticate(jwt));
  if (!account) return unauthorized(res);
  req.account = account;
  next();
};
