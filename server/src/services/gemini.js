import { GoogleGenAI, Type } from "@google/genai";

const DEFAULT_MODEL = "gemini-3.5-flash-lite";

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description:
        "Warm, concise librarian response (1-3 sentences) addressing the user's mood or follow-up refinement.",
    },
    books: {
      type: Type.ARRAY,
      description:
        "At most 3 real, published book recommendations matching the user's request and excluding any books already on their shelf.",
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          author: { type: Type.STRING },
          published: {
            type: Type.STRING,
            description: "Four-digit original publication year, e.g. '2019'.",
          },
          description: {
            type: Type.STRING,
            description: "2-3 sentence spoiler-free book synopsis.",
          },
          genres: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Up to 3 concise genre or mood tags.",
          },
          reason: {
            type: Type.STRING,
            description: "1 concise sentence explaining why this fits what the reader asked for.",
          },
        },
        required: ["title", "author", "published", "description", "genres", "reason"],
      },
    },
  },
  required: ["reply", "books"],
};

function buildSystemInstruction(shelfBooks) {
  const shelfList =
    shelfBooks.length > 0
      ? shelfBooks.map((b) => `- "${b.title}" by ${b.author}`).join("\n")
      : "(The shelf is currently empty.)";

  return [
    "You are the Book Nook AI Librarian: warm, thoughtful, well-read, and concise.",
    "Help readers discover books based on natural-language descriptions of moods, tropes, pacing, themes, or follow-up refinements.",
    "",
    "Strict rules:",
    "1. Recommend AT MOST 3 real, published books per response (0 to 3). Never invent fake books or fake authors.",
    "2. NEVER recommend any book already on the reader's personal shelf listed below.",
    "3. Respect follow-up refinements across the conversation (e.g., 'something shorter', 'less dark', 'replace the second one', 'more like the first').",
    "4. Keep descriptions engaging and spoiler-free (2-3 sentences), with up to 3 short genre/mood tags and a 1-sentence reason tailored to the reader's prompt.",
    "5. Do not use em dashes in your reply, descriptions, or reasons.",
    "",
    "Reader's current personal shelf (DO NOT recommend these):",
    shelfList,
  ].join("\n");
}

function toGeminiContents(messages) {
  return messages
    .filter((m) => m && typeof m.content === "string" && m.content.trim())
    .slice(-14)
    .map((m) => {
      const role = m.role === "assistant" ? "model" : "user";
      let text = m.content.trim();

      if (role === "model" && Array.isArray(m.books) && m.books.length > 0) {
        const bookList = m.books
          .map((b, idx) => `${idx + 1}. "${b.title}" by ${b.author} (${b.published || "Unknown"})`)
          .join("; ");
        text = `${text}\n[Recommended in this turn: ${bookList}]`;
      }

      return {
        role,
        parts: [{ text }],
      };
    });
}

export async function getBookRecommendations({ messages, shelfBooks }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    const err = new Error(
      "GEMINI_API_KEY is not configured on the server. Add it to your .env file to wake the AI librarian."
    );
    err.status = 503;
    throw err;
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;

  const response = await ai.models.generateContent({
    model,
    contents: toGeminiContents(messages),
    config: {
      systemInstruction: buildSystemInstruction(shelfBooks),
      responseMimeType: "application/json",
      responseSchema,
      temperature: 0.7,
    },
  });

  const rawText = response.text;
  if (!rawText) {
    throw new Error("Gemini returned an empty response.");
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("Gemini returned an unexpected format. Please try again.");
  }

  const shelfSet = new Set(
    shelfBooks.map((b) => `${b.title.trim().toLowerCase()}::${b.author.trim().toLowerCase()}`)
  );

  const books = (Array.isArray(parsed.books) ? parsed.books : [])
    .filter((b) => b && typeof b.title === "string" && typeof b.author === "string")
    .filter((b) => !shelfSet.has(`${b.title.trim().toLowerCase()}::${b.author.trim().toLowerCase()}`))
    .slice(0, 3)
    .map((b) => ({
      title: b.title.trim(),
      author: b.author.trim(),
      published: b.published ? String(b.published).trim() : "Unknown",
      description: (b.description || "").trim(),
      genres: Array.isArray(b.genres)
        ? b.genres.map((g) => String(g).trim()).filter(Boolean).slice(0, 3)
        : [],
      reason: (b.reason || "").trim(),
    }));

  return {
    reply:
      typeof parsed.reply === "string" && parsed.reply.trim()
        ? parsed.reply.trim()
        : "Here are a few titles pulled from the quiet stacks for you.",
    books,
  };
}
