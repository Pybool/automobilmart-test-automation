import mongoose from "mongoose";

const BASE_URI = process.env.MONGODB_URI || "mongodb://localhost:27018";

export default async function globalSetup():Promise<void> {
  const workers = Number(process.env.PARALLEL_WORKERS);
  const replicaSet = 'rs0'

  for (let i = 0; i < workers; i++) {
    const dbName = `automobilmart_test_${i}`;
    const uri = `${BASE_URI}/${dbName}?replicaSet=${replicaSet}&directConnection=true`;
    const conn = await mongoose.createConnection(uri).asPromise();
    await conn.dropDatabase();
    await conn.close();
  }
}