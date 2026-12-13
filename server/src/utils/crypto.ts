import { createHash, randomBytes, scrypt } from 'node:crypto';
export const token = () => randomBytes(32).toString('hex');
export const digest = (s: string) => createHash('sha256').update(s).digest('hex');
export const derive = (password: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 }, (err, key) =>
      err ? reject(err) : resolve(key)
    )
  );
export async function credentials(password: string) {
  const salt = token();
  return { salt, hash: (await derive(password, salt)).toString('hex'), version: token() };
}
