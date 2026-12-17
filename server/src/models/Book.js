import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    author: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    published: {
      type: String,
      trim: true,
      default: "Unknown",
      maxlength: 32,
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 3000,
    },
    genres: {
      type: [String],
      default: [],
    },
    coverData: {
      type: String,
      default: "",
    },
    source: {
      type: String,
      enum: ["manual", "ai"],
      default: "manual",
    },
    aiReason: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },
  },
  { timestamps: true }
);

bookSchema.index({ userId: 1, createdAt: -1 });

export const Book = mongoose.model("Book", bookSchema);
