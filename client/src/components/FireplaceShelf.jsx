import { useMemo, useState } from "react";
import { Plus, Search, Sparkles, X } from "lucide-react";
import BookCover from "./BookCover";
import HearthFireplace from "./HearthFireplace";

const BOOKS_PER_ROW = 6;
const MIN_SHELF_ROWS = 6;

function buildShelfRows(list, perRow = BOOKS_PER_ROW, minRows = MIN_SHELF_ROWS) {
  const totalRows = Math.max(minRows, Math.ceil(list.length / perRow));
  const rows = [];
  for (let r = 0; r < totalRows; r++) {
    rows.push(list.slice(r * perRow, (r + 1) * perRow));
  }
  return rows;
}

export default function FireplaceShelf({
  user,
  books,
  loading,
  onSelectBook,
  onOpenAddModal,
  onFindBook,
  onOpenAuthModal,
}) {
  const [filter, setFilter] = useState("");

  const filteredBooks = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return books;
    return books.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        (b.genres || []).some((g) => g.toLowerCase().includes(q))
    );
  }, [books, filter]);

  const shelfRows = useMemo(() => buildShelfRows(filteredBooks), [filteredBooks]);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[300px_1fr]">
        {/* Left: Fireplace & Reading Corner Controls */}
        <HearthFireplace
          user={user}
          count={books.length}
          onFindBook={onFindBook}
          onAddBook={onOpenAddModal}
          onOpenAuthModal={onOpenAuthModal}
        />

        {/* Right: Multi-Row Carved Wooden Bookcase */}
        <section
          aria-label="Your personal bookshelf"
          className="overflow-hidden rounded-xl border-4 border-[#3b2013] bg-gradient-to-b from-[#2c170e] via-[#1f100a] to-[#140a07] shadow-[0_24px_54px_rgba(0,0,0,0.75)]"
        >
          {/* Bookcase Crown Header */}
          <div className="flex flex-col gap-3 border-b-2 border-[#4a2818] bg-[#24130c] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-xl font-semibold text-[#f3e8d4] sm:text-2xl">
                  Your Shelf
                </h2>
                <span className="rounded-full border border-[#e3ad64]/40 bg-[#1b100c] px-2.5 py-0.5 text-xs font-medium text-[#e3ad64]">
                  {books.length} {books.length === 1 ? "volume" : "volumes"}
                </span>
              </div>
              <p className="mt-0.5 text-xs italic text-[#d9c6a3]/80">
                Click any book on the rack to open its card, notes, or remove it.
              </p>
            </div>

            {books.length > 0 && (
              <div className="relative w-full sm:w-60">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#e3ad64]/70" />
                <input
                  type="text"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Filter shelf..."
                  aria-label="Filter your shelf"
                  className="w-full rounded-md border border-[#e3ad64]/30 bg-[#140b07]/90 py-1.5 pl-8 pr-8 text-xs text-[#f3e8d4] placeholder-[#d9c6a3]/45 focus:border-[#e3ad64] focus:outline-none"
                />
                {filter && (
                  <button
                    type="button"
                    onClick={() => setFilter("")}
                    aria-label="Clear shelf filter"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[#d9c6a3]/60 hover:text-[#f3e8d4] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* 6-Row Wooden Bookcase Rack */}
          <div className="relative bg-[#1b0e09] p-3 sm:p-4">
            {loading ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 text-center">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#e3ad64]/25 border-t-[#e3ad64]" />
                <p className="text-sm italic text-[#d9c6a3]">Dusting off your shelves...</p>
              </div>
            ) : (
              <div className="relative overflow-hidden rounded-md border-2 border-[#3b2013] bg-[#120906]">
                {shelfRows.map((row, rowIdx) => (
                  <div key={rowIdx} className="relative">
                    {/* Recessed dark walnut shelf bay */}
                    <div className="min-h-[126px] sm:min-h-[136px] bg-gradient-to-b from-[#0d0604] via-[#150b07] to-[#1c0f0a] px-3 pt-3 pb-1.5 shadow-[inset_0_12px_22px_rgba(0,0,0,0.8)] sm:px-4">
                      {row.length > 0 ? (
                        <div className="grid grid-cols-3 items-end gap-3 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6">
                          {row.map((book) => (
                            <button
                              key={book.id}
                              type="button"
                              onClick={() => onSelectBook(book)}
                              title={`${book.title} by ${book.author}`}
                              className="group flex flex-col items-center text-center focus:outline-none cursor-pointer"
                            >
                              <div className="relative w-[64px] transition-transform duration-250 group-hover:-translate-y-1.5 group-focus-visible:-translate-y-1.5 sm:w-[74px]">
                                <BookCover
                                  title={book.title}
                                  author={book.author}
                                  coverData={book.coverData}
                                  compact
                                  className="aspect-[2/3] w-full"
                                />
                                {book.source === "ai" && (
                                  <span
                                    title="Discovered with AI Librarian"
                                    className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#1b100c]/85 text-[#e3ad64] ring-1 ring-[#e3ad64]/45 shadow"
                                  >
                                    <Sparkles className="h-2.5 w-2.5" />
                                  </span>
                                )}
                              </div>

                              <p className="font-display mt-1 w-full max-w-[82px] truncate text-[10px] font-medium text-[#d9c6a3]/90 transition-colors group-hover:text-[#e3ad64]">
                                {book.title}
                              </p>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="h-[104px] sm:h-[114px]" aria-hidden="true" />
                      )}
                    </div>

                    {/* Wooden shelf plank under each row */}
                    <div className="wooden-plank relative h-3 w-full">
                      <div className="absolute inset-x-3 top-0.5 h-px bg-[#e3ad64]/15" />
                    </div>
                  </div>
                ))}

                {/* Empty / Filter Overlay centered neatly over the empty bookcase */}
                {books.length === 0 && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
                    <div className="pointer-events-auto leather-card max-w-md rounded-xl px-6 py-6 text-center shadow-2xl">
                      <span className="text-[11px] uppercase tracking-[0.22em] text-[#e3ad64]/80">
                        Empty Bookcase
                      </span>
                      <h3 className="font-display mt-1.5 text-xl font-semibold text-[#f3e8d4]">
                        Your shelves await their first story
                      </h3>
                      <p className="mt-2 text-xs italic leading-relaxed text-[#d9c6a3]/90">
                        Ask the Gemini AI librarian for up to three tailored picks, or place a book
                        onto the rack manually.
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                        <button
                          type="button"
                          onClick={onFindBook}
                          className="brass-btn font-display flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Ask AI Librarian
                        </button>
                        <button
                          type="button"
                          onClick={onOpenAddModal}
                          className="flex items-center gap-1.5 rounded-md border border-[#e3ad64]/40 bg-[#2a160f] px-4 py-2 text-xs text-[#f3e8d4] transition hover:border-[#e3ad64] hover:bg-[#4a2717] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5 text-[#e3ad64]" />
                          Add Manually
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {books.length > 0 && filteredBooks.length === 0 && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
                    <div className="pointer-events-auto leather-card rounded-xl px-6 py-5 text-center shadow-2xl">
                      <p className="text-sm italic text-[#d9c6a3]">
                        No books on your shelf match &ldquo;{filter}&rdquo;.
                      </p>
                      <button
                        type="button"
                        onClick={() => setFilter("")}
                        className="mt-3 text-xs text-[#e3ad64] underline hover:text-[#f3e8d4] cursor-pointer"
                      >
                        Show all {books.length} books
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
