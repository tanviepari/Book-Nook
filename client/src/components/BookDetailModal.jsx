import { useEffect, useState } from "react";
import { Calendar, Check, Save, Sparkles, Trash2, X } from "lucide-react";
import BookCover from "./BookCover";

export default function BookDetailModal({ book, onClose, onRemove, onUpdateNotes }) {
  const [notes, setNotes] = useState(book?.notes || "");
  const [savingNotes, setSavingNotes] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setNotes(book?.notes || "");
    setConfirmRemove(false);
    setError("");
    setSavedNotice(false);
  }, [book]);

  useEffect(() => {
    if (!book) return;
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [book, onClose]);

  if (!book) return null;

  async function handleSaveNotes(e) {
    e.preventDefault();
    setSavingNotes(true);
    setError("");
    try {
      await onUpdateNotes(book.id, notes);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } catch (err) {
      setError(err.message || "Could not save your notes.");
    } finally {
      setSavingNotes(false);
    }
  }

  async function handleRemove() {
    setRemoving(true);
    setError("");
    try {
      await onRemove(book.id);
      onClose();
    } catch (err) {
      setError(err.message || "Could not remove book.");
      setRemoving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-detail-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="leather-card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl p-5 sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close book details"
          className="absolute right-4 top-4 rounded-md p-1.5 text-[#d9c6a3] transition hover:bg-[#1b100c]/70 hover:text-[#f3e8d4] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col gap-6 sm:flex-row">
          <div className="mx-auto w-40 shrink-0 sm:mx-0 sm:w-44">
            <BookCover
              title={book.title}
              author={book.author}
              coverData={book.coverData}
              className="aspect-[2/3] w-full"
            />
          </div>

          <div className="flex flex-1 flex-col">
            <div className="pr-8">
              {book.source === "ai" && (
                <span className="mb-2 inline-flex items-center gap-1 rounded-full border border-[#e3ad64]/40 bg-[#1b100c]/70 px-2.5 py-0.5 text-[11px] text-[#e3ad64]">
                  <Sparkles className="h-3 w-3" />
                  Recommended by AI Librarian
                </span>
              )}
              <h2
                id="book-detail-title"
                className="font-display text-2xl font-semibold leading-tight text-[#f3e8d4]"
              >
                {book.title}
              </h2>
              <p className="mt-1 text-sm italic text-[#d9c6a3]">by {book.author}</p>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#e3ad64]">
                <Calendar className="h-3.5 w-3.5" />
                First published: {book.published || "Unknown"}
              </p>
            </div>

            {Array.isArray(book.genres) && book.genres.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {book.genres.map((genre, idx) => (
                  <span
                    key={idx}
                    className="rounded border border-[#e3ad64]/35 bg-[#e3ad64]/15 px-2 py-0.5 text-[11px] text-[#e3ad64]"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )}

            <p className="mt-4 text-sm leading-relaxed text-[#f3e8d4]/90">
              {book.description || "No description saved for this volume."}
            </p>

            {book.aiReason && (
              <div className="mt-3 rounded-md border border-[#e3ad64]/25 bg-[#1b100c]/60 px-3 py-2 text-xs italic text-[#d9c6a3]">
                <span className="font-semibold not-italic text-[#e3ad64]">Librarian&rsquo;s note: </span>
                {book.aiReason}
              </div>
            )}
          </div>
        </div>

        {/* Personal Reading Notes */}
        <form onSubmit={handleSaveNotes} className="mt-6 border-t border-[#e3ad64]/20 pt-5">
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="book-personal-notes"
              className="text-xs uppercase tracking-[0.15em] text-[#e3ad64]"
            >
              Personal Notes
            </label>
            {savedNotice && (
              <span className="flex items-center gap-1 text-xs text-emerald-300">
                <Check className="h-3.5 w-3.5" />
                Saved
              </span>
            )}
          </div>
          <textarea
            id="book-personal-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Jot down favorite quotes, thoughts, or who lent you this book..."
            className="w-full rounded-md border border-[#e3ad64]/30 bg-[#180e0a]/85 px-3 py-2 text-sm text-[#f3e8d4] placeholder-[#d9c6a3]/40 focus:border-[#e3ad64] focus:outline-none"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              disabled={savingNotes}
              className="flex items-center gap-1.5 rounded-md border border-[#e3ad64]/45 bg-[#2a160f] px-3.5 py-1.5 text-xs font-medium text-[#f3e8d4] transition hover:border-[#e3ad64] hover:bg-[#3e2116] cursor-pointer disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5 text-[#e3ad64]" />
              {savingNotes ? "Saving..." : "Save Notes"}
            </button>

            {!confirmRemove ? (
              <button
                type="button"
                onClick={() => setConfirmRemove(true)}
                className="flex items-center gap-1.5 rounded-md border border-red-400/35 bg-red-950/35 px-3.5 py-1.5 text-xs font-medium text-red-200 transition hover:bg-red-900/50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove from Shelf
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-red-200">Remove this book?</span>
                <button
                  type="button"
                  disabled={removing}
                  onClick={handleRemove}
                  className="rounded bg-red-600 px-3 py-1 text-xs font-semibold text-white transition hover:bg-red-500 cursor-pointer disabled:opacity-60"
                >
                  {removing ? "Removing..." : "Confirm"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRemove(false)}
                  className="rounded border border-[#e3ad64]/30 px-2.5 py-1 text-xs text-[#d9c6a3] hover:text-[#f3e8d4] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </form>

        {error && (
          <p className="mt-3 rounded border border-red-400/35 bg-red-950/50 px-3 py-2 text-xs text-red-200">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
