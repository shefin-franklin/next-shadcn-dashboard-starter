import { schemas as states } from './state.mjs';
import express from 'express';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import { createHash, randomBytes, scrypt, timingSafeEqual, randomInt } from 'node:crypto';
import { promisify } from 'node:util';
import { z } from 'zod';
import { mailtrapConfig, sendReset } from './mailtrap.mjs';
import { database } from './database.mjs';

const { collection: db, ping } = await database(process.env.MONGODB_URI);
const accounts = db('accounts'),
  sessions = db('sessions');
const app = express();
const production = process.env.NODE_ENV === 'production';
const origin = process.env.APP_ORIGIN;
if (production && (!origin?.startsWith('https://') || new URL(origin).origin !== origin))
  throw Error('Set APP_ORIGIN to the HTTPS frontend origin without a trailing slash');
const mail = mailtrapConfig(process.env);
const cookie = production ? '__Host-dashboard' : 'dashboard';
const options = { httpOnly: true, sameSite: 'lax', secure: production, path: '/' };
const token = () => randomBytes(32).toString('hex');
const digest = (s) => createHash('sha256').update(s).digest('hex');
const derive = (password, salt) =>
  promisify(scrypt)(password, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 });
async function credentials(password) {
  const salt = token();
  return { salt, hash: (await derive(password, salt)).toString('hex'), version: token() };
}
const email = z.string().trim().toLowerCase().max(254).email();
const password = z.string().min(12).max(128);
const login = z.object({ email, password });
const unauthorized = (res) => res.status(401).json({ error: 'Please sign in again.' });
app.disable('x-powered-by');
if (process.env.RENDER === 'true') app.set('trust proxy', 1);
app.get('/health', async (_req, res) => {
  try {
    await ping();
    res.json({ status: 'ok' });
  } catch {
    res.status(503).json({ status: 'unavailable' });
  }
});
app.use(
  (req, res, next) => {
    res.set('Cache-Control', 'private, no-store');
    if (
      req.method !== 'GET' &&
      (req.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json' ||
        req.get('sec-fetch-site') === 'cross-site' ||
        (origin && req.get('origin') !== origin))
    )
      return res.sendStatus(403);
    next();
  },
  cookieParser(),
  express.json({ limit: '1mb' })
);

// Limit expensive password operations separately from session reads.
const throttle = rateLimit({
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
app.use(
  '/api/auth',
  rateLimit({ windowMs: 60000, limit: 120, skip: (req) => req.method === 'GET' })
);
async function signIn(req, res, account) {
  const secret = token(),
    maxAge = 7 * 86400000;
  await sessions.deleteOne({ _id: digest(req.cookies[cookie] || '') });
  await sessions.insertOne({
    _id: digest(secret),
    email: account._id,
    version: account.version,
    expires: new Date(Date.now() + maxAge)
  });
  res
    .cookie(cookie, secret, { ...options, maxAge })
    .json({ name: account.name, email: account._id });
}
app.post('/api/auth/signup', throttle, async (req, res) => {
  const input = login.extend({ name: z.string().trim().min(2).max(50) }).parse(req.body);
  const account = {
    _id: input.email,
    name: input.name,
    owner: token(),
    ...(await credentials(input.password))
  };
  try {
    await accounts.insertOne(account);
  } catch (e) {
    if (e.code === 11000)
      return res.status(409).json({ error: 'Unable to create account. Try signing in.' });
    throw e;
  }
  await signIn(req, res, account);
});
app.post('/api/auth/login', throttle, async (req, res) => {
  const input = login.parse(req.body);
  const account = await accounts.findOne({ _id: input.email });
  const key = await derive(input.password, account?.salt || token());
  if (!account || !timingSafeEqual(key, Buffer.from(account.hash, 'hex')))
    return res.status(401).json({ error: 'Incorrect email or password.' });
  await signIn(req, res, account);
});
app.post('/api/auth/forgot', throttle, async (req, res) => {
  const id = email.parse(req.body?.email);
  if (!mail)
    return res
      .status(503)
      .json({ error: 'Email recovery is not configured. Contact your administrator.' });
  const code = token();
  const result = await accounts.updateOne(
    { _id: id },
    { $set: { reset: digest(code), until: new Date(Date.now() + 900000) } }
  );
  // Keep the public response identical for known and unknown addresses.
  if (result.matchedCount)
    void sendReset(mail, id, code).catch(async () => {
      console.error('Mailtrap password recovery delivery failed');
      await accounts
        .updateOne({ _id: id, reset: digest(code) }, { $unset: { reset: 1, until: 1 } })
        .catch(() => console.error('Failed to invalidate undelivered reset'));
    });
  res.json({ ok: true });
});
app.post('/api/auth/reset', throttle, async (req, res) => {
  const input = z.object({ code: z.string().length(64), password }).parse(req.body);
  const query = { reset: digest(input.code), until: { $gt: new Date() } };
  if (await accounts.findOne(query)) {
    const result = await accounts.updateOne(query, {
      $set: await credentials(input.password),
      $unset: { reset: 1, until: 1 }
    });
    if (result.matchedCount) return res.json({ ok: true });
  }
  res.status(400).json({ error: 'Invalid or expired reset link.' });
});
app.post('/api/auth/logout', async (req, res) => {
  await sessions.deleteOne({ _id: digest(req.cookies[cookie] || '') });
  res.clearCookie(cookie, options).json({ ok: true });
});
app.use(async (req, res, next) => {
  if (!req.cookies[cookie]) return unauthorized(res);
  const session = await sessions.findOne({
    _id: digest(req.cookies[cookie] || ''),
    expires: { $gt: new Date() }
  });
  if (!session) return unauthorized(res);
  const account = await accounts.findOne({ _id: session.email, version: session.version });
  if (!account) return unauthorized(res);
  req.account = account;
  next();
});
app.get('/api/auth/me', (req, res) => res.json({ name: req.account.name, email: req.account._id }));
app.post('/api/auth/password', throttle, async (req, res) => {
  const input = z.object({ current: password, password }).parse(req.body),
    a = req.account;
  if (!timingSafeEqual(await derive(input.current, a.salt), Buffer.from(a.hash, 'hex')))
    return res.status(400).json({ error: 'Current password is incorrect.' });
  const change = await credentials(input.password);
  const result = await accounts.updateOne(
    { _id: a._id, version: a.version },
    { $set: change, $unset: { reset: 1, until: 1 } }
  );
  if (!result.matchedCount) return unauthorized(res);
  await signIn(req, res, { ...a, ...change });
});
const field = z.string().trim().min(1).max(200);
const schemas = {
  products: z.object({
    photo_url: z
      .string()
      .max(700000)
      .regex(/^data:image\/(webp|png);base64,[A-Za-z0-9+/]+=*$/)
      .optional(),
    name: field,
    category: field,
    description: z.string().max(5000),
    price: z.number().nonnegative()
  }),
  users: z.object({
    first_name: field,
    last_name: field,
    email,
    phone: z.string().max(60),
    role: field,
    status: field
  })
};
for (const [name, schema] of Object.entries(schemas)) {
  const records = db(name),
    path = '/api/' + name,
    singular = name.slice(0, -1);
  const key = (req) => ({
    owner: req.account.owner,
    id: z.coerce.number().int().positive().parse(req.params.id)
  });
  const expose = ({ _id, owner, ...row }) => row;
  const ok = () => ({ success: true, time: new Date().toISOString(), message: 'OK' });
  app.get(path, async (req, res) => {
    const { page, limit, search, categories, roles, sort } = z
      .object({
        page: z.coerce.number().int().min(1).max(1000000).default(1),
        limit: z.coerce.number().int().min(1).max(500).default(10),
        search: z.string().max(200).optional(),
        categories: z.string().max(500).optional(),
        roles: z.string().max(500).optional(),
        sort: z.string().max(1000).optional()
      })
      .parse(req.query);
    const filter = { owner: req.account.owner };
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = Object.keys(schema.shape)
        .filter((k) => k !== 'price' && k !== 'photo_url')
        .map((k) => ({ [k]: regex }));
    }
    if (categories) filter.category = { $in: categories.split(/[.,]/) };
    if (roles) filter.role = { $in: roles.split(/[.,]/) };
    const order = {};
    if (sort) {
      let parsed;
      try {
        parsed = JSON.parse(sort);
      } catch {
        return res.sendStatus(400);
      }
      for (const item of z.array(z.object({ id: z.string(), desc: z.boolean() })).parse(parsed)) {
        if (
          Object.hasOwn(schema.shape, item.id) ||
          ['id', 'created_at', 'updated_at'].includes(item.id)
        )
          order[item.id] = item.desc ? -1 : 1;
      }
    }
    order.id ??= -1;
    const offset = (page - 1) * limit;
    const rows = await records.find(filter).sort(order).skip(offset).limit(limit).toArray();
    res.json({
      ...ok(),
      [name]: rows.map(expose),
      ['total_' + name]: await records.countDocuments(filter),
      offset,
      limit
    });
  });
  app.get(path + '/:id', async (req, res) => {
    const row = await records.findOne(key(req));
    if (!row) return res.status(404).json({ success: false });
    res.json({ ...ok(), [singular]: expose(row) });
  });
  app.post(path, async (req, res) => {
    const now = new Date().toISOString();
    const row = {
      ...schema.parse(req.body),
      id: randomInt(1, 2 ** 47),
      owner: req.account.owner,
      created_at: now,
      updated_at: now
    };
    if (name === 'products') row.photo_url ??= '/product.svg';
    await records.insertOne(row);
    res.status(201).json({ ...ok(), [singular]: expose(row) });
  });
  app.put(path + '/:id', async (req, res) => {
    const result = await records.updateOne(key(req), {
      $set: { ...schema.parse(req.body), updated_at: new Date().toISOString() }
    });
    res.status(result.matchedCount ? 200 : 404).json({ success: !!result.matchedCount });
  });
  app.delete(path + '/:id', async (req, res) => {
    const result = await records.deleteOne(key(req));
    res.status(result.deletedCount ? 200 : 404).json({ success: !!result.deletedCount });
  });
}
const state = db('state');
const stateKeys = z.enum(['chat', 'kanban', 'notifications', 'profile', 'account', 'preferences']);
function stateId(req) {
  return req.account.owner + ':' + stateKeys.parse(req.params.key);
}
app.get('/api/state/:key', async (req, res) => {
  const doc = await state.findOne({ _id: stateId(req) });
  res.json(doc?.value ?? null);
});
app.put('/api/state/:key', async (req, res) => {
  const value = states[stateKeys.parse(req.params.key)].parse(req.body);
  if (req.params.key === 'profile') value.email = req.account._id;
  await state.updateOne({ _id: stateId(req) }, { $set: { value } }, { upsert: true });
  res.json(value);
});
app.use((err, req, res, next) => {
  if (err instanceof z.ZodError || err.status === 400)
    return res.status(400).json({ error: 'Check the submitted fields.' });
  console.error('API failure', err.name, err.code);
  res.status(err.status === 413 ? 413 : 500).json({ error: 'Request failed.' });
});
app.listen(Number(process.env.API_PORT || 4000), process.env.API_HOST || '127.0.0.1', () =>
  console.log('Dashboard API ready')
);
