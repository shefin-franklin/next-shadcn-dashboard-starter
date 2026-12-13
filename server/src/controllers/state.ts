import { z } from 'zod';
import type { Request, RequestHandler } from 'express';
import { state } from '../config/database.ts';
import { schemas as states } from '../schemas/state.ts';
const stateKeys = z.enum(['chat', 'kanban', 'notifications', 'profile', 'account', 'preferences']);
function stateId(req: Request) {
  return req.account.owner + ':' + stateKeys.parse(req.params.key);
}
export const read: RequestHandler = async (req, res) => {
  const doc = await state.findOne({ _id: stateId(req) });
  res.json(doc?.value ?? null);
};
export const write: RequestHandler = async (req, res) => {
  const value = states[stateKeys.parse(req.params.key)].parse(req.body);
  if ('email' in value) value.email = req.account._id;
  await state.updateOne({ _id: stateId(req) }, { $set: { value } }, { upsert: true });
  res.json(value);
};
