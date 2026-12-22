import { Router } from "express";
import mongoose from "mongoose";
import { Book } from "../models/Book.js";
import { ensureDb } from "../config/db.js";
import { requireUser } from "../middleware/requireUser.js";
import { lookupGoogleBookCover, searchGoogleBooks } from "../services/googleBooks.js";

const router = Router();

const MAX_COVER_CHARS = 650_000;

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function serializeBook(book) {
  return {
    id: book._id.toString(),
    title: book.title,
    author: book.author,
    published: book.published || "Unknown",
    description: book.description || "",
    genres: book.genres || [],
    coverData: book.coverData || "",
    source: book.source || "manual",
    aiReason: book.aiReason || "",
    notes: book.notes || "",
    createdAt: book.createdAt,
  };
}

// Optional metadata lookup works for both guests and signed-in users
router.get("/lookup", async (req, res) => {
  const q = typeof req.query?.q === "string" ? req.query.q : "";
  const items = await searchGoogleBooks(q, 5);
  res.json({ items });
});

router.use(ensureDb, requireUser);

router.get("/", async (req, res, next) => {
  try {
    const books = await Book.find({ userId: req.user._id }).sort({ createdAt: -1 });

    // Best-effort backfill of missing covers for AI-discovered books already on the shelf
    const missingCovers = books.filter((b) => !b.coverData && b.source === "ai").slice(0, 6);
    if (missingCovers.length > 0) {
      await Promise.all(
        missingCovers.map(async (book) => {
          const coverData = await lookupGoogleBookCover(book.title, book.author);
          if (coverData) {
            book.coverData = coverData;
            await Book.updateOne({ _id: book._id }, { $set: { coverData } }).catch(() => {});
          }
        })
      );
    }

    res.json({
      books: books.map(serializeBook),
      count: books.length,
    });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
    const author = typeof req.body?.author === "string" ? req.body.author.trim() : "";
    const published =
      typeof req.body?.published === "string" && req.body.published.trim()
        ? req.body.published.trim()
        : "Unknown";
    const description =
      typeof req.body?.description === "string" ? req.body.description.trim() : "";
    const coverData =
      typeof req.body?.coverData === "string" ? req.body.coverData.trim() : "";
    const source = req.body?.source === "ai" ? "ai" : "manual";
    const aiReason = typeof req.body?.aiReason === "string" ? req.body.aiReason.trim() : "";
    const notes = typeof req.body?.notes === "string" ? req.body.notes.trim() : "";

    const rawGenres = Array.isArray(req.body?.genres)
      ? req.body.genres
      : typeof req.body?.genres === "string"
        ? req.body.genres.split(",")
        : [];

    const genres = rawGenres
      .map((g) => String(g).trim())
      .filter(Boolean)
      .slice(0, 5);

    if (!title || !author) {
      return res.status(400).json({ error: "Both title and author are required." });
    }

    if (coverData.length > MAX_COVER_CHARS) {
      return res
        .status(400)
        .json({ error: "Cover image is too large. Please choose a smaller image." });
    }

    if (
      coverData &&
      !coverData.startsWith("data:image/") &&
      !coverData.startsWith("https://") &&
      !coverData.startsWith("http://")
    ) {
      return res.status(400).json({ error: "Invalid cover format." });
    }

    const existing = await Book.findOne({
      userId: req.user._id,
      title: { $regex: `^${escapeRegex(title)}$`, $options: "i" },
      author: { $regex: `^${escapeRegex(author)}$`, $options: "i" },
    });

    if (existing) {
      return res.status(409).json({
        error: `"${existing.title}" is already on your shelf.`,
        book: serializeBook(existing),
      });
    }

    const created = await Book.create({
      userId: req.user._id,
      title,
      author,
      published,
      description,
      genres,
      coverData,
      source,
      aiReason,
      notes,
    });

    res.status(201).json({ book: serializeBook(created) });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid book ID." });
    }

    const updates = {};
    if (typeof req.body?.notes === "string") {
      updates.notes = req.body.notes.trim().slice(0, 2000);
    }

    const updated = await Book.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { $set: updates },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ error: "Book not found on your shelf." });
    }

    res.json({ book: serializeBook(updated) });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid book ID." });
    }

    const deleted = await Book.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!deleted) {
      return res.status(404).json({ error: "Book not found on your shelf." });
    }

    res.json({ removedId: id });
  } catch (error) {
    next(error);
  }
});

export default router;
