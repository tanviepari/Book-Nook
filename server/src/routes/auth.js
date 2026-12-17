import { Router } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { requireUser } from "../middleware/requireUser.js";

const router = Router();

router.post("/register", async (req, res, next) => {
  try {
    const rawUsername = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (rawUsername.length < 2 || rawUsername.length > 32) {
      return res.status(400).json({ error: "Username must be between 2 and 32 characters." });
    }
    if (password.length < 4) {
      return res.status(400).json({ error: "Password must be at least 4 characters." });
    }

    const usernameLower = rawUsername.toLowerCase();
    const existing = await User.findOne({ usernameLower });
    if (existing) {
      return res.status(409).json({ error: "That username is already taken. Try logging in instead." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: rawUsername,
      usernameLower,
      passwordHash,
    });

    res.status(201).json({
      user: {
        id: user._id.toString(),
        username: user.username,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const rawUsername = typeof req.body?.username === "string" ? req.body.username.trim() : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!rawUsername || !password) {
      return res.status(400).json({ error: "Please enter both username and password." });
    }

    const user = await User.findOne({ usernameLower: rawUsername.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: "Invalid username or password." });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid username or password." });
    }

    res.json({
      user: {
        id: user._id.toString(),
        username: user.username,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get("/me", requireUser, (req, res) => {
  res.json({
    user: {
      id: req.user._id.toString(),
      username: req.user.username,
    },
  });
});

export default router;
