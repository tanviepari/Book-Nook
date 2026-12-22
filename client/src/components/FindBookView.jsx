import { useEffect, useRef, useState } from "react";
import { ArrowLeft, BookmarkCheck, BookmarkPlus, RotateCcw, Send, Sparkles } from "lucide-react";
import { aiApi } from "../lib/api";
import BookCover from "./BookCover";

const STARTER_PROMPTS = [
  "A cozy mystery set in a quiet bookshop or rainy coastal town",
  "Atmospheric fantasy with rich worldbuilding, not overly grim",
  "An emotional literary novel about found family and second chances",
  "A gripping psychological thriller I can finish over a weekend",
];

const REFINEMENT_CHIPS = [
  "Make them shorter reads",
  "A bit lighter and more hopeful",
  "Something older or classic",
  "Swap the second book for a standalone",
];

function isBookOnShelf(candidate, shelfBooks) {
  const t = (candidate.title || "").trim().toLowerCase();
  const a = (candidate.author || "").trim().toLowerCase();
  return shelfBooks.some(
    (b) => b.title.trim().toLowerCase() === t && b.author.trim().toLowerCase() === a
  );
}

export default function FindBookView({
  shelfBooks,
  messages,
  setMessages,
  onAddToShelf,
  onBackToShelf,
}) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [addingKey, setAddingKey] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  async function sendPrompt(text) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const payload = nextMessages.map((m) => ({
        role: m.role,
        content: m.content,
        books: m.books,
      }));
      const shelfSummary = shelfBooks.map((b) => ({ title: b.title, author: b.author }));
      const data = await aiApi.recommend(payload, shelfSummary);

      const assistantMsg = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content: data.reply,
        books: Array.isArray(data.books) ? data.books.slice(0, 3) : [],
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(err.message || "The librarian couldn't reach the stacks. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendPrompt(input);
  }

  function handleNewChat() {
    setMessages([]);
    setError("");
    setInput("");
  }

  async function handleAddBook(book) {
    const key = `${book.title}::${book.author}`;
    setAddingKey(key);
    setError("");
    try {
      await onAddToShelf({
        title: book.title,
        author: book.author,
        published: book.published || "Unknown",
        description: book.description || "",
        genres: book.genres || [],
        coverData: book.coverData || "",
        source: "ai",
        aiReason: book.reason || "",
      });
    } catch (err) {
      if (err.status !== 409) {
        setError(err.message || "Could not add book to your shelf.");
      }
    } finally {
      setAddingKey(null);
    }
  }

  const hasConversation = messages.length > 0;
  const lastTurnHadBooks =
    messages.length > 0 &&
    messages[messages.length - 1].role === "assistant" &&
    (messages[messages.length - 1].books?.length || 0) > 0;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e3ad64]/30 bg-[#1e100b]/90 px-5 py-4 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackToShelf}
              className="flex items-center gap-1 rounded border border-[#e3ad64]/30 bg-[#2a160f] px-2.5 py-1 text-xs text-[#d9c6a3] transition hover:border-[#e3ad64] hover:text-[#f3e8d4] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Shelf
            </button>
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#e3ad64]/80">
              Gemini AI Librarian
            </span>
          </div>
          <h1 className="font-display mt-2 text-2xl font-semibold text-[#f3e8d4] sm:text-3xl">
            Find Your Next Book
          </h1>
          <p className="mt-1 text-xs italic text-[#d9c6a3]/85 sm:text-sm">
            Describe a mood, pacing, or world, and get up to three tailored picks.{" "}
            <span className="text-[#e3ad64]">
              {shelfBooks.length} {shelfBooks.length === 1 ? "book" : "books"}
            </span>{" "}
            on your shelf will be skipped automatically.
          </p>
        </div>

        {hasConversation && (
          <button
            type="button"
            onClick={handleNewChat}
            className="flex items-center gap-1.5 rounded-md border border-[#e3ad64]/35 bg-[#2a160f] px-3.5 py-2 text-xs font-medium text-[#f3e8d4] transition hover:border-[#e3ad64] hover:bg-[#4a2717] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#e3ad64]" />
            New Chat
          </button>
        )}
      </div>

      {/* Conversation Area */}
      <div className="space-y-6">
        {!hasConversation && (
          <div className="leather-card rounded-xl p-6 text-center sm:p-10">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#e3ad64]/45 bg-[#1b100c] text-[#e3ad64] shadow">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-semibold text-[#f3e8d4] sm:text-2xl">
              What are you in the mood to read?
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm italic text-[#d9c6a3]/85">
              Tell the librarian anything: tropes you love, books you finished recently, or the
              feeling you want while reading by the fire.
            </p>

            <div className="mx-auto mt-6 grid max-w-3xl grid-cols-1 gap-2.5 sm:grid-cols-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendPrompt(prompt)}
                  className="rounded-md border border-[#e3ad64]/30 bg-[#1b100c]/80 px-4 py-3 text-left text-xs leading-relaxed text-[#f3e8d4] transition hover:border-[#e3ad64] hover:bg-[#2a160f] cursor-pointer"
                >
                  &ldquo;{prompt}&rdquo;
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className="space-y-4">
            {msg.role === "user" ? (
              <div className="flex justify-end">
                <div className="max-w-2xl rounded-xl rounded-br-sm border border-[#e3ad64]/45 bg-[#f3e8d4] px-4 py-3 text-sm text-[#3a1c12] shadow-lg">
                  {msg.content}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex justify-start">
                  <div className="max-w-2xl rounded-xl rounded-bl-sm border border-[#e3ad64]/30 bg-[#23130d]/95 px-4 py-3 text-sm leading-relaxed text-[#f3e8d4] shadow-lg">
                    <span className="mb-1 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#e3ad64]">
                      <Sparkles className="h-3 w-3" />
                      Book Nook Librarian
                    </span>
                    <p>{msg.content}</p>
                  </div>
                </div>

                {Array.isArray(msg.books) && msg.books.length > 0 && (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {msg.books.map((book, idx) => {
                      const saved = isBookOnShelf(book, shelfBooks);
                      const key = `${book.title}::${book.author}`;
                      const isAdding = addingKey === key;

                      return (
                        <article
                          key={`${msg.id}-book-${idx}`}
                          className="leather-card relative flex flex-col rounded-lg rounded-b-[4px] p-5 pb-6 transition-transform duration-300 hover:-translate-y-1"
                        >
                          {/* Classic wooden shelf ledge underneath each card */}
                          <div
                            aria-hidden="true"
                            className="wooden-plank pointer-events-none absolute -bottom-3 -left-2 -right-2 h-3.5 rounded-b"
                          />

                          <div className="mx-auto mb-4 w-36">
                            <BookCover
                              title={book.title}
                              author={book.author}
                              coverData={book.coverData}
                              className="aspect-[2/3] w-full"
                            />
                          </div>

                          <div className="flex flex-1 flex-col">
                            <h3 className="font-display text-lg font-semibold leading-snug text-[#f3e8d4]">
                              {book.title}
                            </h3>
                            <p className="mt-0.5 text-xs italic text-[#d9c6a3]">
                              by {book.author}
                            </p>
                            <p className="mt-1 text-xs text-[#e3ad64]">
                              First Published: {book.published || "Unknown"}
                            </p>

                            <p className="mt-3 text-xs leading-relaxed text-[#f3e8d4]/90">
                              {book.description}
                            </p>

                            {book.reason && (
                              <p className="mt-2.5 rounded border border-[#e3ad64]/20 bg-[#1b100c]/55 px-2.5 py-2 text-[11px] italic text-[#d9c6a3]">
                                {book.reason}
                              </p>
                            )}

                            {Array.isArray(book.genres) && book.genres.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-1.5">
                                {book.genres.map((g, gIdx) => (
                                  <span
                                    key={gIdx}
                                    className="rounded border border-[#e3ad64]/35 bg-[#e3ad64]/15 px-2 py-0.5 text-[10px] text-[#e3ad64]"
                                  >
                                    {g}
                                  </span>
                                ))}
                              </div>
                            )}

                            <div className="mt-auto pt-4">
                              <button
                                type="button"
                                disabled={saved || isAdding}
                                onClick={() => handleAddBook(book)}
                                className={`flex w-full items-center justify-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition ${
                                  saved
                                    ? "border border-emerald-400/35 bg-emerald-950/55 text-emerald-200 cursor-default"
                                    : "brass-btn font-display cursor-pointer"
                                }`}
                              >
                                {saved ? (
                                  <>
                                    <BookmarkCheck className="h-4 w-4" />
                                    On Your Shelf
                                  </>
                                ) : (
                                  <>
                                    <BookmarkPlus className="h-4 w-4" />
                                    {isAdding ? "Adding to Shelf..." : "Add to Shelf"}
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3 rounded-xl border border-[#e3ad64]/25 bg-[#1e100b]/90 px-4 py-4 text-sm italic text-[#d9c6a3]">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#e3ad64]/30 border-t-[#e3ad64]" />
            <span>The librarian is browsing the quiet stacks for up to three matches...</span>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-400/40 bg-red-950/55 px-4 py-3 text-xs text-red-200">
            {error}
          </div>
        )}

        {/* Quick follow-up chips */}
        {!loading && lastTurnHadBooks && (
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-[11px] uppercase tracking-[0.14em] text-[#e3ad64]/75">
              Refine:
            </span>
            {REFINEMENT_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendPrompt(chip)}
                className="rounded-full border border-[#e3ad64]/30 bg-[#1b100c]/85 px-3 py-1 text-xs text-[#d9c6a3] transition hover:border-[#e3ad64] hover:text-[#f3e8d4] cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Prompt Composer */}
      <form
        onSubmit={handleSubmit}
        className="sticky bottom-3 z-20 mt-6 rounded-xl border border-[#e3ad64]/40 bg-[#170d09]/95 p-3 shadow-[0_14px_34px_rgba(0,0,0,0.75)] backdrop-blur-md"
      >
        <div className="flex items-end gap-2.5">
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendPrompt(input);
              }
            }}
            placeholder={
              hasConversation
                ? "Refine these picks (e.g., 'more atmospheric, less dark, or swap the first one')..."
                : "Describe the kind of book you're craving..."
            }
            className="max-h-36 flex-1 resize-none rounded-lg border border-[#e3ad64]/25 bg-[#110906] px-3.5 py-2.5 text-sm text-[#f3e8d4] placeholder-[#d9c6a3]/45 focus:border-[#e3ad64] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="brass-btn font-display flex h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </div>
        <p className="mt-1.5 px-1 text-[11px] text-[#d9c6a3]/55">
          Chat memory stays in this tab only. Refreshing or starting a new chat clears it, while
          your saved shelf is always remembered.
        </p>
      </form>
    </main>
  );
}
