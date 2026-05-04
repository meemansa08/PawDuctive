import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

const defaultUri = "mongodb://localhost:27017/pawductive";

let isConnected = false;
let memoryServer: MongoMemoryServer | null = null;

export async function connectMongo() {
  if (isConnected) return;

  const userProvidedUri = Boolean(process.env.MONGODB_URI);
  const uri = process.env.MONGODB_URI ?? defaultUri;

  mongoose.set("strictQuery", true);

  try {
    await mongoose.connect(uri);
    isConnected = true;
    return;
  } catch (err) {
    const allowMemoryFallback =
      process.env.USE_MEMORY_MONGO === "true" || !userProvidedUri;

    if (!allowMemoryFallback) throw err;

    if (!memoryServer) {
      memoryServer = await MongoMemoryServer.create();
    }
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    isConnected = true;
    // eslint-disable-next-line no-console
    console.warn(
      "[mongo] Using in-memory MongoDB: accounts disappear when the API process stops. Set MONGODB_URI for a real database.",
    );
  }
}

