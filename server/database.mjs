import { MongoClient } from 'mongodb';
export async function database(uri) {
  if (!uri && process.env.NODE_ENV === 'production') throw Error('MONGODB_URI required');
  const client = await new MongoClient(uri || 'mongodb://127.0.0.1:27017/dashboard', {
    serverSelectionTimeoutMS: 10000
  }).connect();
  const db = client.db();
  await db.collection('sessions').createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
  for (const name of ['products', 'users'])
    await db.collection(name).createIndex({ owner: 1, id: 1 }, { unique: true });
  return { collection: (name) => db.collection(name), ping: () => db.command({ ping: 1 }) };
}
