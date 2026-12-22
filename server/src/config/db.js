import mongoose from "mongoose";

let lastDbError = null;
let connectingPromise = null;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    lastDbError = null;
    return;
  }

  if (connectingPromise) {
    return connectingPromise;
  }

  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/book-nook";
  mongoose.set("strictQuery", true);

  connectingPromise = mongoose
    .connect(uri, {
      serverSelectionTimeoutMS: 5000,
    })
    .then(() => {
      lastDbError = null;
      console.log(`Connected to MongoDB (${mongoose.connection.name})`);
    })
    .catch((err) => {
      lastDbError = err;
      throw err;
    })
    .finally(() => {
      connectingPromise = null;
    });

  return connectingPromise;
}

export function getDbStatus() {
  return {
    connected: mongoose.connection.readyState === 1,
    error: lastDbError ? lastDbError.message : null,
  };
}

export async function ensureDb(_req, res, next) {
  if (getDbStatus().connected) {
    return next();
  }
  try {
    await connectDB();
    return next();
  } catch (error) {
    return res.status(503).json({
      error:
        "Cannot connect to MongoDB. If using MongoDB Atlas, verify your IP address is whitelisted under Network Access and your MONGODB_URI is correct.",
      details: error.message,
    });
  }
}
