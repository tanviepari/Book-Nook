import { Router } from "express";
import mongoose from "mongoose";
import { connectDB, getDbStatus } from "../config/db.js";
import { Book } from "../models/Book.js";
import { User } from "../models/User.js";
import { getBookRecommendations } from "../services/gemini.js";
import { lookupGoogleBookCover } from "../services/googleBooks.js";

const router = Router();

router.post("/recommend", async (req, res, next) => {
  try {
    const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const hasUserMessage = messages.some(
      (m) => m?.role === "user" && typeof m?.content === "string" && m.content.trim().length > 0
    );

    if (!hasUserMessage) {
      return res.status(400).json({ error: "Please describe what kind of book you are looking for." });
    }

    let shelfBooks = Array.isArray(req.body?.shelfBooks)
      ? req.body.shelfBooks
          .filter((b) => b && typeof b.title === "string" && typeof b.author === "string")
          .map((b) => ({ title: b.title.trim(), author: b.author.trim() }))
          .slice(0, 200)
      : [];

    const userId = req.header("x-user-id");
    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      if (!getDbStatus().connected) {
        await connectDB().catch(() => {});
      }
      if (getDbStatus().connected) {
        const user = await User.findById(userId).select("_id").lean();
        if (user) {
          shelfBooks = await Book.find({ userId: user._id }).select("title author").lean();
        }
      }
    }

    const { reply, books } = await getBookRecommendations({
      messages,
      shelfBooks,
    });

    const enrichedBooks = await Promise.all(
      books.map(async (book) => {
        const coverData = await lookupGoogleBookCover(book.title, book.author);
        return {
          ...book,
          coverData,
        };
      })
    );

    res.json({
      reply,
      books: enrichedBooks,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
