import mongoose from "mongoose";
import { getServerEnv } from "./env";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __eccomMongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.__eccomMongooseCache ?? {
  conn: null,
  promise: null,
};

if (!globalThis.__eccomMongooseCache) {
  globalThis.__eccomMongooseCache = cached;
}

/**
 * Cached MongoDB connection helper using Mongoose.
 */
export async function connectToDatabase(): Promise<typeof mongoose> {
  if (typeof window !== "undefined") {
    throw new Error("connectToDatabase() cannot be called in browser code.");
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const { mongodbUri } = getServerEnv();
    if (!mongodbUri) {
      throw new Error("MONGODB_URI is not configured in .env.local.");
    }

    cached.promise = mongoose
      .connect(mongodbUri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 2500,
      })
      .catch((error) => {
        cached.promise = null;
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
