import { BookOpen, Plus, Sparkles } from "lucide-react";

export default function HearthFireplace({ user, count, onFindBook, onAddBook, onOpenAuthModal }) {
  const titleText = user ? `${user.username}’s Reading Nook` : "Your Reading Nook";
  return (
    <aside className="flex flex-col gap-5 lg:sticky lg:top-22">
      {/* Mantle & Hearth Card */}
      <div className="relative overflow-hidden rounded-xl border border-[#e3ad64]/35 bg-gradient-to-b from-[#2b170f] via-[#1d0f0a] to-[#120906] p-5 shadow-[0_22px_45px_rgba(0,0,0,0.6)]">
        {/* Ambient warm fire glow */}
        <div
          aria-hidden="true"
          className="animate-hearth-glow pointer-events-none absolute -bottom-10 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,146,54,0.38)_0%,rgba(201,138,61,0.12)_48%,transparent_75%)]"
        />

        {/* Carved timber mantlepiece + candles */}
        <div className="relative mb-4">
          <div className="flex items-end justify-between px-4 pb-1">
            {/* Left candles */}
            <div className="flex items-end gap-2">
              <div className="flex flex-col items-center">
                <div className="h-2.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_12px_#fbbf24] animate-flame" />
                <div className="h-6 w-2.5 rounded-t-sm bg-gradient-to-b from-[#f7ebd4] to-[#c9ad84]" />
              </div>
              <div className="flex flex-col items-center">
                <div className="h-2 w-1.5 rounded-full bg-amber-200 shadow-[0_0_10px_#fbbf24] animate-flame-slow" />
                <div className="h-4 w-2 rounded-t-sm bg-gradient-to-b from-[#f3e3c3] to-[#bfa277]" />
              </div>
            </div>

            {/* Brass collection plaque */}
            <div className="rounded border border-[#e3ad64]/45 bg-[#1b100c]/90 px-3 py-1 text-center shadow">
              <span className="block text-[9px] uppercase tracking-[0.2em] text-[#e3ad64]/80">
                Collection
              </span>
              <span className="font-display text-sm font-semibold text-[#f3e8d4]">
                {count} {count === 1 ? "Book" : "Books"}
              </span>
            </div>

            {/* Right candle */}
            <div className="flex flex-col items-center">
              <div className="h-2.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_12px_#fbbf24] animate-flame-slow" />
              <div className="h-5 w-2.5 rounded-t-sm bg-gradient-to-b from-[#f7ebd4] to-[#c9ad84]" />
            </div>
          </div>

          {/* Mantle ledge */}
          <div className="wooden-plank h-3 w-full rounded-sm" />
        </div>

        {/* Arched Stone & Brick Hearth */}
        <div className="relative mx-auto flex h-44 w-full max-w-[260px] flex-col items-center justify-end overflow-hidden rounded-t-[120px] border-4 border-[#4a2b1a] bg-gradient-to-b from-[#170c08] via-[#1c0e09] to-[#2e150b] px-4 pb-3 shadow-[inset_0_12px_28px_rgba(0,0,0,0.85)]">
          {/* Brick interior lines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, transparent, transparent 15px, rgba(227,173,100,0.22) 15px, rgba(227,173,100,0.22) 16px)",
            }}
          />

          {/* Rising embers */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-10 flex justify-center gap-6">
            <span className="animate-ember-1 h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_6px_#f59e0b]" />
            <span className="animate-ember-2 h-1 w-1 rounded-full bg-orange-300 shadow-[0_0_6px_#fb923c]" />
            <span className="animate-ember-3 h-1.5 w-1.5 rounded-full bg-yellow-200 shadow-[0_0_6px_#fde047]" />
          </div>

          {/* Flames */}
          <div aria-hidden="true" className="relative z-10 flex items-end justify-center">
            <div className="animate-flame-slow -mr-3 h-14 w-9 rounded-t-full rounded-b-lg bg-gradient-to-t from-orange-600 via-amber-500 to-yellow-200/90 opacity-85 blur-[0.5px]" />
            <div className="animate-flame z-10 h-20 w-12 rounded-t-full rounded-b-lg bg-gradient-to-t from-red-600 via-orange-400 to-yellow-100 shadow-[0_0_26px_rgba(251,146,60,0.85)]" />
            <div className="animate-flame-slow -ml-3 h-12 w-8 rounded-t-full rounded-b-lg bg-gradient-to-t from-orange-600 via-amber-400 to-yellow-200/85 opacity-85 blur-[0.5px]" />
          </div>

          {/* Glowing logs */}
          <div aria-hidden="true" className="relative z-20 -mt-2 flex items-center justify-center gap-1">
            <div className="h-3.5 w-20 -rotate-6 rounded-full border border-amber-500/30 bg-gradient-to-r from-[#2c150c] via-[#4a2212] to-[#241008] shadow-[0_0_12px_rgba(249,115,22,0.5)]" />
            <div className="-ml-10 h-3.5 w-20 rotate-6 rounded-full border border-amber-500/30 bg-gradient-to-r from-[#241008] via-[#4a2212] to-[#2c150c] shadow-[0_0_12px_rgba(249,115,22,0.5)]" />
          </div>
        </div>

        {/* Hearth sill */}
        <div className="mx-auto h-2.5 w-full max-w-[280px] rounded-b bg-[#3a2013] shadow-[0_6px_14px_rgba(0,0,0,0.65)] ring-1 ring-[#e3ad64]/20" />

        {/* Corner Greeting & Primary CTAs */}
        <div className="relative z-10 mt-5 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-[#e3ad64]/80">
            Fireside Corner
          </p>
          <h1 className="font-display mt-1 text-xl font-semibold text-[#f3e8d4]">
            {titleText}
          </h1>
          <p className="mt-1.5 text-xs italic leading-relaxed text-[#d9c6a3]/85">
            Pull up a chair by the fire. Click any book on your shelves to open its card, or ask
            the AI librarian for your next read.
          </p>

          <div className="mt-4 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onFindBook}
              className="brass-btn font-display flex w-full items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              Find a Book with AI
            </button>
            <button
              type="button"
              onClick={onAddBook}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-[#e3ad64]/35 bg-[#2a160f]/80 px-4 py-2 text-xs font-medium text-[#f3e8d4] transition hover:border-[#e3ad64] hover:bg-[#4a2717] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-[#e3ad64]" />
              Add Book Manually
            </button>
          </div>
        </div>
      </div>

      {/* Storage / AI reminder */}
      <div className="rounded-lg border border-[#e3ad64]/20 bg-[#1a0e0a]/80 px-4 py-3 text-xs text-[#d9c6a3]/80 flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-4 w-4 shrink-0 text-[#e3ad64]" />
          <span>
            {user
              ? "Synced to your MongoDB account. Your AI librarian checks this shelf to avoid duplicates."
              : "Stored locally in this browser. Your AI librarian still remembers this shelf."}
          </span>
        </div>
        {!user && (
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="self-start text-[11px] font-medium text-[#e3ad64] underline hover:text-[#f3e8d4] cursor-pointer"
          >
            Sign in or register to sync to MongoDB
          </button>
        )}
      </div>
    </aside>
  );
}
