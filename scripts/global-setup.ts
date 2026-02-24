import mongoose from 'mongoose';

const CI = process.env.CI === 'true';
const BASE_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const REPLICA_SET = 'rs0';

async function clearDatabase(uri: string):Promise<void> {
  const conn = await mongoose.createConnection(uri).asPromise();
  const collections = await conn.db!.collections();

  for (const collection of collections) {
    if (collection.collectionName !== 'users') {
      await collection.deleteMany({});
    }
  }
  await conn.close();
}

export default async function globalSetup(): Promise<void> {
  const workers = Number(process.env.PARALLEL_WORKERS || 1);

  if (CI || workers > 1) {
    for (let i = 0; i < workers; i++) {
      const dbName = `automobilmart_test_${i}`;
      const uri = `${BASE_URI}/${dbName}?replicaSet=${REPLICA_SET}&directConnection=true`;

      await clearDatabase(uri);
    }
  } else {
    const uri = `mongodb://localhost:27017/automobilmart-test`;
    await clearDatabase(uri);
  }
}
