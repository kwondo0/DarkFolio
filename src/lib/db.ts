import mongoose from "mongoose";

type CachedConnection = {
  connection: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalWithMongoose = globalThis as typeof globalThis & {
  mongooseConnection?: CachedConnection;
};

const cached = (globalWithMongoose.mongooseConnection ??= {
  connection: null,
  promise: null,
});

export async function connectToDatabase() {
  if (cached.connection) return cached.connection;

  if (!cached.promise) {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("MONGODB_URI is not configured. Add it to .env.local.");
    }
    cached.promise = mongoose.connect(uri, { bufferCommands: false });
  }

  try {
    cached.connection = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.connection;
}
