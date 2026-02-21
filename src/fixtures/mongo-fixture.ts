import mongoose from 'mongoose';

export async function connectTestDB():Promise<void> {
  const workerIndex = process.env.TEST_WORKER_INDEX || '0';
  const replicaSet = 'rs0';
  const BASE_URI = process.env.MONGODB_URI || 'mongodb://localhost:27018/?replicaSet=rs0';
  const dbName = `automobilmart_test_${workerIndex}`;

  const uri = `${BASE_URI}/${dbName}?replicaSet=${replicaSet}&directConnection=true`;
  await mongoose.connect(uri);
}
