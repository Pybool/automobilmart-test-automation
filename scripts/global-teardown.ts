const axios = require('axios');
import mongoose from 'mongoose';

const CI = process.env.CI === 'true';
const BASE_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const REPLICA_SET = 'rs0';

async function clearDatabase(uri: string): Promise<void> {
  const conn = await mongoose.createConnection(uri).asPromise();

  const collections = await conn.db!.collections();

  for (const collection of collections) {
    if (collection.collectionName !== 'users') {
      await collection.deleteMany({});
    }
  }

  await conn.close();
}

export default async function globalTeardown(): Promise<void> {
  const workers = Number(process.env.PARALLEL_WORKERS || 1);

  if (CI || workers > 1) {
    for (let i = 0; i < workers; i++) {
      const dbName = `automobilmart_test_${i}`;
      const uri = `${BASE_URI}/${dbName}?replicaSet=${REPLICA_SET}&directConnection=true`;

      const conn = await mongoose.createConnection(uri).asPromise();
      await conn.dropDatabase();
      await conn.close();
    }
  } else {
    const uri = `mongodb://localhost:27017/automobilmart-test`;
    clearDatabase(uri);
  }
  const res = await axios.post(
    `${process.env.API_BASE_URL || 'http://localhost:8000'}/test/generate-contracts`
  );
  const report = res?.data?.report || null;
  if (report) {
    console.log('Contract generted ', report);
  }
}
