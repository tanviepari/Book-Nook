import { useEffect, useState } from "react";
import { BookPlus, ImagePlus, Search, Trash2, X } from "lucide-react";
import { booksApi } from "../lib/api";
import { compressCoverImage } from "../lib/imageUtils";
import BookCover from "./BookCover";

export default function AddBookModal({ isOpen, onClose, onAddBook }) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [published, setPublished] = useState("");
  const [genresText, setGenresText] = useState("");
  const [description, setDescription] = useState("");
  const [notes, setNotes] = useState("");
  const [coverData, setCoverData] = useState("");

  const [lookupQuery, setLookupQuery] = useState("");
  const [lookupResults, setLookupResults] = useState([]);
  const [lookingUp, setLookingUp] = useState(false);

  const [processingImage, setProcessingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function resetForm() {
    setTitle("");
    setAuthor("");
    setPublished("");
    setGenresText("");
    setDescription("");
    setNotes("");
    setCoverData("");
    setLookupQuery("");
    setLookupResults([]);
    setError("");
  }

  async function handleLookup(e) {
    e.preventDefault();
    if (!lookupQuery.trim()) return;
    setLookingUp(true);
    setError("");
    try {
      const data = await booksApi.lookup(lookupQuery.trim());
      setLookupResults(data.items || []);
      if (!data.items?.length) {
        setError("No Google Books matches found — you can still enter details manually below.");
      }
    } catch {
      setError("Lookup unavailable right now — enter your book details manually below.");
    } finally {
      setLookingUp(false);
    }
  }

  function applyLookupItem(item) {
    setTitle(item.title || "");
    setAuthor(item.author || "");
    setPublished(item.published && item.published !== "Unknown" ? item.published : "");
    setGenresText((item.genres || []).join(", "));
    setDescription(item.description || "");
    if (item.coverData) {
      setCoverData(item.coverData);
    }
    setLookupResults([]);
    setError("");
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessingImage(true);
    setError("");
    try {
      const compressed = await compressCoverImage(file);
      setCoverData(compressed);
    } catch (err) {
      setError(err.message || "Could not process image.");
    } finally {
      setProcessingImage(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await onAddBook({
        title: title.trim(),
        author: author.trim(),
        published: published.trim() || "Unknown",
        genres: genresText
          .split(",")
          .map((g) => g.trim())
          .filter(Boolean)
          .slice(0, 5),
        description: description.trim(),
        notes: notes.trim(),
        coverData,
        source: "manual",
      });
      resetForm();
      onClose();
    } catch (err) {
      setError(err.message || "Could not add book to your shelf.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-book-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="leather-card relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl p-5 sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close add book modal"
          className="absolute right-4 top-4 rounded-md p-1.5 text-[#d9c6a3] transition hover:bg-[#1b100c]/70 hover:text-[#f3e8d4] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 id="add-book-title" className="font-display text-2xl font-semibold text-[#f3e8d4]">
          Place a Book on Your Shelf
        </h2>
        <p className="mt-1 text-xs italic text-[#d9c6a3]">
          Add details manually with an optional cover upload, or quick-fill from Google Books.
        </p>

        {/* Optional Google Books quick-fill */}
        <form onSubmit={handleLookup} className="mt-4 rounded-lg border border-[#e3ad64]/20 bg-[#180e0a]/75 p-3">
          <label
            htmlFor="google-books-lookup"
            className="mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-[#e3ad64]/85"
          >
            Optional Quick-Fill (Google Books)
          </label>
          <div className="flex gap-2">
            <input
              id="google-books-lookup"
              type="text"
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
              placeholder="Search by title or author..."
              className="flex-1 rounded border border-[#e3ad64]/25 bg-[#120a07] px-3 py-1.5 text-xs text-[#f3e8d4] placeholder-[#d9c6a3]/40 focus:border-[#e3ad64] focus:outline-none"
            />
            <button
              type="submit"
              disabled={lookingUp}
              className="flex items-center gap-1.5 rounded border border-[#e3ad64]/40 bg-[#2a160f] px-3 py-1.5 text-xs text-[#f3e8d4] hover:border-[#e3ad64] cursor-pointer disabled:opacity-60"
            >
              <Search className="h-3.5 w-3.5 text-[#e3ad64]" />
              {lookingUp ? "Searching..." : "Search"}
            </button>
          </div>

          {lookupResults.length > 0 && (
            <div className="mt-2.5 max-h-44 space-y-1.5 overflow-y-auto">
              {lookupResults.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => applyLookupItem(item)}
                  className="flex w-full items-center gap-3 rounded border border-[#e3ad64]/15 bg-[#22120c] p-2 text-left transition hover:border-[#e3ad64]/50 cursor-pointer"
                >
                  {item.coverData ? (
                    <img
                      src={item.coverData}
                      alt=""
                      className="h-11 w-8 rounded-sm object-cover shrink-0"
                    />
                  ) : (
                    <div className="h-11 w-8 rounded-sm bg-[#4a2717] shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[#f3e8d4]">{item.title}</p>
                    <p className="truncate text-[11px] italic text-[#d9c6a3]/80">
                      {item.author || "Unknown Author"} · {item.published}
                    </p>
                  </div>
                  <span className="text-[11px] text-[#e3ad64]">Use</span>
                </button>
              ))}
            </div>
          )}
        </form>

        {/* Manual Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="flex flex-col gap-5 sm:flex-row">
            {/* Cover Upload Column */}
            <div className="flex flex-col items-center gap-2.5 sm:w-40 shrink-0">
              <div className="w-32 sm:w-full">
                <BookCover
                  title={title || "New Book"}
                  author={author || "Author"}
                  coverData={coverData}
                  className="aspect-[2/3] w-full"
                />
              </div>

              <label className="flex w-full items-center justify-center gap-1.5 rounded border border-[#e3ad64]/40 bg-[#1b100c]/85 px-3 py-1.5 text-xs text-[#f3e8d4] transition hover:border-[#e3ad64] cursor-pointer">
                <ImagePlus className="h-3.5 w-3.5 text-[#e3ad64]" />
                <span>{processingImage ? "Compressing..." : coverData ? "Change Cover" : "Upload Cover"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {coverData && (
                <button
                  type="button"
                  onClick={() => setCoverData("")}
                  className="flex items-center gap-1 text-[11px] text-[#d9c6a3]/75 hover:text-red-300 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  Remove cover
                </button>
              )}
            </div>

            {/* Metadata Inputs */}
            <div className="flex-1 space-y-3">
              <div>
                <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#e3ad64]">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. The Night Circus"
                  className="w-full rounded border border-[#e3ad64]/30 bg-[#180e0a]/85 px-3 py-2 text-sm text-[#f3e8d4] placeholder-[#d9c6a3]/40 focus:border-[#e3ad64] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#e3ad64]">
                    Author *
                  </label>
                  <input
                    type="text"
                    required
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g. Erin Morgenstern"
                    className="w-full rounded border border-[#e3ad64]/30 bg-[#180e0a]/85 px-3 py-2 text-sm text-[#f3e8d4] placeholder-[#d9c6a3]/40 focus:border-[#e3ad64] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#e3ad64]">
                    Year
                  </label>
                  <input
                    type="text"
                    value={published}
                    onChange={(e) => setPublished(e.target.value)}
                    placeholder="2011"
                    className="w-full rounded border border-[#e3ad64]/30 bg-[#180e0a]/85 px-3 py-2 text-sm text-[#f3e8d4] placeholder-[#d9c6a3]/40 focus:border-[#e3ad64] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#e3ad64]">
                  Genres (comma-separated)
                </label>
                <input
                  type="text"
                  value={genresText}
                  onChange={(e) => setGenresText(e.target.value)}
                  placeholder="Fantasy, Magical Realism, Cozy"
                  className="w-full rounded border border-[#e3ad64]/30 bg-[#180e0a]/85 px-3 py-2 text-sm text-[#f3e8d4] placeholder-[#d9c6a3]/40 focus:border-[#e3ad64] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#e3ad64]">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What makes this book special..."
                  className="w-full rounded border border-[#e3ad64]/30 bg-[#180e0a]/85 px-3 py-2 text-sm text-[#f3e8d4] placeholder-[#d9c6a3]/40 focus:border-[#e3ad64] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs uppercase tracking-[0.12em] text-[#e3ad64]">
                  Personal Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional thoughts or shelf note..."
                  className="w-full rounded border border-[#e3ad64]/30 bg-[#180e0a]/85 px-3 py-2 text-sm text-[#f3e8d4] placeholder-[#d9c6a3]/40 focus:border-[#e3ad64] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {error && (
            <p className="rounded border border-red-400/35 bg-red-950/50 px-3 py-2 text-xs text-red-200">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2.5 border-t border-[#e3ad64]/20 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#e3ad64]/30 px-4 py-2 text-xs font-medium text-[#d9c6a3] hover:text-[#f3e8d4] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || processingImage}
              className="brass-btn font-display flex items-center gap-2 rounded-md px-5 py-2 text-sm font-semibold cursor-pointer"
            >
              <BookPlus className="h-4 w-4" />
              {submitting ? "Shelving..." : "Add to Shelf"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
