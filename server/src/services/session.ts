import { SignJWT, jwtVerify } from 'jose';
import type { Request, Response } from 'express';
import { accounts, sessions, type Account } from '../config/database.ts';
import { digest, token } from '../utils/crypto.ts';
import { production } from '../config/env.ts';
const secret = process.env.JWT_SECRET || (production ? '' : token());
if (Buffer.byteLength(secret) < 32) throw Error('JWT_SECRET must contain at least 32 random bytes');
const key = new TextEncoder().encode(secret);
const issuer = 'shefin-api',
  audience = 'shefin-dashboard';
export const cookie = production ? '__Host-dashboard' : 'dashboard';
export const options = { httpOnly: true, sameSite: 'lax', secure: production, path: '/' } as const;
export async function signIn(req: Request, res: Response, account: Account) {
  const maxAge = 7 * 86400000;
  const jwt = await new SignJWT()
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuer(issuer)
    .setAudience(audience)
    .setSubject(account.owner)
    .setJti(token())
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(key);
  if (req.cookies[cookie]) await sessions.deleteOne({ _id: digest(req.cookies[cookie]) });
  await sessions.insertOne({
    _id: digest(jwt),
    email: account._id,
    version: account.version,
    expires: new Date(Date.now() + maxAge)
  });
  res.cookie(cookie, jwt, { ...options, maxAge }).json({ name: account.name, email: account._id });
}
export async function authenticate(jwt: string) {
  const verified = await jwtVerify(jwt, key, {
    issuer,
    audience,
    algorithms: ['HS256'],
    typ: 'JWT',
    requiredClaims: ['exp', 'iat', 'sub', 'jti']
  }).catch(() => null);
  if (!verified) return null;
  // One indexed lookup and join keeps revocation immediate without a second network round trip.
  const [account] = await sessions
    .aggregate<Account>([
      { $match: { _id: digest(jwt), expires: { $gt: new Date() } } },
      {
        $lookup: {
          from: accounts.collectionName,
          localField: 'email',
          foreignField: '_id',
          as: 'account'
        }
      },
      { $unwind: '$account' },
      {
        $match: {
          'account.owner': verified.payload.sub,
          $expr: { $eq: ['$account.version', '$version'] }
        }
      },
      { $replaceWith: '$account' }
    ])
    .toArray();
  return account;
}
