import mongoose from 'mongoose';
import { ENV } from './env.js';

// Next.js reloads modules in dev and runs many lambdas in prod: reuse one
// connection instead of opening a new one per request.
const globalCache = globalThis;

if (!globalCache.__outpresenceMongo) {
  globalCache.__outpresenceMongo = { conn: null, promise: null };
}

const cached = globalCache.__outpresenceMongo;

export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    mongoose.set('strictQuery', true);

    cached.promise = mongoose
      .connect(ENV.MONGODB_URI, {
        serverSelectionTimeoutMS: 20000,
        maxPoolSize: 10,
      })
      .then((instance) => {
        instance.connection.on('error', (error) => {
          console.error('[mongodb] connection error:', error.message);
        });
        instance.connection.on('disconnected', () => {
          cached.conn = null;
          cached.promise = null;
        });
        return instance;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

export default connectDB;
