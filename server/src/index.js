import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import { connectDB, ensureDb, getDbStatus } from "./config/db.js";
import { createRateLimiter } from "./middleware/rateLimit.js";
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

app.set("trust proxy", 1);

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin / server-to-server requests or configured origins
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  })
);
app.use(express.json({ limit: "2mb" }));

const authLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 30,
  message: "Too many sign-in attempts. Please wait a few minutes before trying again.",
});

const aiLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 25,
  message: "Too many librarian requests right now. Please wait a few minutes before asking again.",
});

app.get("/api/health", (_req, res) => {
  const db = getDbStatus();
  res.status(db.connected ? 200 : 503).json({
    ok: db.connected,
    service: "book-nook-api",
    db,
  });
});

app.use("/api/auth", authLimiter, ensureDb, authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/ai", aiLimiter, aiRoutes);

const clientDistDir = path.resolve(__dirname, "../../client/dist");
const shouldServeClient =
  process.env.NODE_ENV === "production" ||
  process.env.SERVE_CLIENT === "true" ||
  process.env.RENDER === "true" ||
  Boolean(process.env.RAILWAY_ENVIRONMENT);

if (shouldServeClient && fs.existsSync(path.join(clientDistDir, "index.html"))) {
  app.use(express.static(clientDistDir));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) {
      return next();
    }
    return res.sendFile(path.join(clientDistDir, "index.html"));
  });
}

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
