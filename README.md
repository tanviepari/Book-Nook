# Book Nook 2.0

A cozy personal reading corner with a fireside bookshelf and a Gemini-powered AI librarian.

## Features

- **Personal Reading Corner (Home)**: Candlelit study aesthetic with an animated fireplace beside your dynamic wooden bookshelf and live collection count.
- **Your Shelf (MongoDB)**:
  - View your collected books as cover cells on wooden shelf rows.
  - Click any book to view its full details, save personal reading notes, or remove it from your collection.
  - Add books manually with optional compressed cover image uploads (stored directly in MongoDB) and optional Google Books quick-fill.
- **Find a Book (AI Librarian)**:
  - Describe what you want to read in natural language and receive up to 3 tailored recommendations from the Gemini API.
  - Refine picks conversationally across follow-up turns (chat memory stays in frontend state and clears on refresh or **New Chat**).
  - Automatically remembers your saved MongoDB shelf so the AI never recommends books you already own.
  - One-click **Add to Shelf** directly from any recommendation card.
- **Multi-user Shelves**: Simple username + password registration and login so each reader has their own personal shelf.

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Lucide Icons
- **Backend**: Node.js, Express
- **Database**: MongoDB (Mongoose)
- **AI**: Google Gemini API (`@google/genai`)
- **Book Metadata (Optional)**: Google Books API

## Setup

1. Copy `.env.example` to `.env` in the repository root and set your keys:
   - `MONGODB_URI` (local MongoDB or MongoDB Atlas connection string)
   - `GEMINI_API_KEY` (from Google AI Studio)
   - `GOOGLE_BOOKS_API_KEY` (optional, for cover/metadata enrichment)
2. Install dependencies:
   ```bash
   npm install
   npm run install:all
   ```
3. Run both frontend and backend in development:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`
