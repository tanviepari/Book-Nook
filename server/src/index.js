import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import { connectDB, getDbStatus } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import bookRoutes from "./routes/books.js";
import aiRoutes from "./routes/ai.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env first, then server/.env if present
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  })
);
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_req, res) => {
  const db = getDbStatus();
  res.status(db.connected ? 200 : 503).json({
    ok: db.connected,
    service: "book-nook-api",
    db,
  });
});

async function ensureDb(_req, res, next) {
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

app.use("/api/auth", ensureDb, authRoutes);
app.use("/api/books", ensureDb, bookRoutes);
app.use("/api/ai", ensureDb, aiRoutes);

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  const message = err.message || "Something went wrong in the library.";
  if (status >= 500) {
    console.error("[API Error]", err);
  }
  res.status(status).json({ error: message });
});

async function start() {
  try {
    await connectDB();
  } catch (error) {
    console.error(
      "Initial MongoDB connection failed (server will still listen and retry on request):",
      error.message
    );
  }

  app.listen(PORT, () => {
    console.log(`Book Nook server listening on http://localhost:${PORT}`);
  });
}

start();
