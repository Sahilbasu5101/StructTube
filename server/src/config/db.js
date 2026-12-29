import mongoose from "mongoose";

let isConnected = false;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log(
      "[db] MONGODB_URI not set. Running API in in-memory fallback mode."
    );
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000,
    });
    isConnected = true;
    console.log("[db] Connected to MongoDB.");
    return true;
  } catch (error) {
    console.warn(
      "[db] Could not reach MongoDB. Running API in in-memory fallback mode.",
      error.message
    );
    isConnected = false;
    return false;
  }
}

export function getDbStatus() {
  return isConnected && mongoose.connection.readyState === 1;
}
