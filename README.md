# Book Nook 2.0

A cozy personal reading corner with a fireside bookshelf and a Gemini-powered AI librarian.

## Features

- **Personal Reading Corner (Home)**: Candlelit study aesthetic with an animated fireplace beside a 6-row wooden bookcase and live collection count.
- **Your Shelf (Guest Local Storage or MongoDB Sync)**:
  - Use immediately without signing in (stored in browser `localStorage`), or register/sign in with a username and password to sync your shelf in MongoDB.
  - View collected books as cover cells on wooden shelf rows, click any cover to view full details, save personal reading notes, or remove it.
  - Add books manually with optional compressed WebP/JPEG cover uploads and optional Google Books / Open Library quick-fill.
- **Find a Book (AI Librarian)**:
  - Describe what you want to read in natural language and receive up to 3 tailored recommendations from the Gemini API.
  - Refine picks conversationally across follow-up turns (chat memory stays in frontend state and clears on refresh or **New Chat**).
  - Automatically remembers your saved shelf (MongoDB or local browser storage) so the AI skips books you already have.
  - One-click **Add to Shelf** directly from any recommendation card.

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Lucide Icons
- **Backend**: Node.js, Express
- **Database**: MongoDB (Mongoose)
- **AI**: Google Gemini API (`@google/genai`)
- **Book Covers & Metadata**: Open Library Covers & Search API, optional Google Books API

## Local Setup

1. Copy `.env.example` to `.env` in the repository root and set your keys:
   - `MONGODB_URI` (local MongoDB or Atlas connection string)
   - `GEMINI_API_KEY` (your Gemini API key)
   - `GOOGLE_BOOKS_API_KEY` (optional)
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

## Deploying (Single-Service on Render / Railway)

In production (`NODE_ENV=production`), the Express server automatically serves the built `client/dist` frontend alongside `/api/*` and includes IP rate limiting on `/api/ai` and `/api/auth`.

- **Build Command**: `npm run install:all && npm run build`
- **Start Command**: `npm start`
- **Environment Variables**:
  - `NODE_ENV=production`
  - `MONGODB_URI=...` (ensure `0.0.0.0/0` is allowed in MongoDB Atlas Network Access)
  - `GEMINI_API_KEY=...`
  - `GEMINI_MODEL=gemini-3.5-flash-lite`
