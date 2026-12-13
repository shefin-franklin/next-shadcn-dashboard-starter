import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { MongoServerError } from 'mongodb';
import { verifications } from '../config/database.ts';
import { token } from '../utils/crypto.ts';
import { MailDeliveryError, sendVerification, type mailtrapConfig } from './mailtrap.ts';

const key = process.env.JWT_SECRET || token();
function signature(email: string, nonce: string, code: string) {
  return createHmac('sha256', key)
    .update(JSON.stringify(['signup', email, nonce, code]))
    .digest();
}

export async function issueCode(
  mail: NonNullable<ReturnType<typeof mailtrapConfig>>,
  email: string
) {
  const code = randomInt(1000000).toString().padStart(6, '0');
  const nonce = token();
  const now = Date.now();
  const challenge = {
    nonce,
    signature: signature(email, nonce, code).toString('hex'),
    remaining: 5,
    resendAt: new Date(now + 60000),
    expires: new Date(now + 600000)
  };
  // A concurrent request inside the cooldown collides with the unique email key.
  try {
    await verifications.updateOne(
      { _id: email, resendAt: { $lte: new Date(now) } },
      { $set: challenge },
      { upsert: true }
    );
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) return 'cooldown';
    throw error;
  }
  try {
    await sendVerification(mail, email, code);
    return 'sent';
  } catch (error) {
    console.error(
      'Mailtrap verification failed',
      error instanceof MailDeliveryError ? error.status : 'network or response error'
    );
    await verifications.deleteOne({ _id: email, nonce });
    return 'failed';
  }
}

export async function consumeCode(email: string, code: string) {
  // Reserve one attempt atomically, even for simultaneous submissions.
  const challenge = await verifications.findOneAndUpdate(
    { _id: email, expires: { $gt: new Date() }, remaining: { $gt: 0 } },
    { $inc: { remaining: -1 } },
    { returnDocument: 'before' }
  );
  if (
    !challenge ||
    !timingSafeEqual(
      signature(email, challenge.nonce, code),
      Buffer.from(challenge.signature, 'hex')
    )
  )
    return false;
  const result = await verifications.deleteOne({
    _id: email,
    nonce: challenge.nonce,
    expires: { $gt: new Date() }
  });
  return result.deletedCount === 1;
}
