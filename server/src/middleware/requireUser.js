import mongoose from "mongoose";
import { User } from "../models/User.js";

export async function requireUser(req, res, next) {
  try {
    const userId = req.header("x-user-id");

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({ error: "Please sign in to access your shelf." });
    }

    const user = await User.findById(userId).select("_id username");
    if (!user) {
      return res.status(401).json({ error: "User session not found. Please sign in again." });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
