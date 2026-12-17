import { BookMarked, LogIn, LogOut, Plus, Sparkles } from "lucide-react";

export default function Navbar({
  user,
  activeView,
  onNavigate,
  bookCount,
  onOpenAddModal,
  onOpenAuthModal,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e3ad64]/20 bg-[#140b08]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="flex items-center gap-2.5 text-left cursor-pointer group"
        >
          <img
            src="/iconImg.png"
            alt="Book Nook"
            className="h-9 w-9 rounded-full object-cover ring-1 ring-[#e3ad64]/50 transition group-hover:ring-[#e3ad64]"
          />
          <div>
            <span className="font-display block text-lg font-semibold leading-none text-[#f3e8d4]">
              Book Nook
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#e3ad64]/75">
              Personal Library
            </span>
          </div>
        </button>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition cursor-pointer ${
              activeView === "home"
                ? "bg-[#6b3a22] text-[#f3e8d4] ring-1 ring-[#e3ad64]/50 shadow"
                : "text-[#d9c6a3] hover:bg-[#2a160f] hover:text-[#f3e8d4]"
            }`}
          >
            <BookMarked className="h-4 w-4 text-[#e3ad64]" />
            <span>Your Shelf</span>
            <span className="rounded-full bg-[#1b100c]/85 px-2 py-0.5 text-xs font-medium text-[#e3ad64]">
              {bookCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("discover")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition cursor-pointer ${
              activeView === "discover"
                ? "bg-[#e3ad64] font-medium text-[#3a1c12] shadow"
                : "text-[#d9c6a3] hover:bg-[#2a160f] hover:text-[#f3e8d4]"
            }`}
          >
            <Sparkles
              className={`h-4 w-4 ${activeView === "discover" ? "text-[#3a1c12]" : "text-[#e3ad64]"}`}
            />
            <span>Find a Book</span>
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 rounded-md border border-[#e3ad64]/40 bg-[#2a160f]/90 px-3 py-1.5 text-xs font-medium text-[#f3e8d4] transition hover:border-[#e3ad64] hover:bg-[#4a2717] cursor-pointer sm:text-sm"
          >
            <Plus className="h-4 w-4 text-[#e3ad64]" />
            <span className="hidden sm:inline">Add Book</span>
          </button>

          {user ? (
            <div className="flex items-center gap-1.5 rounded-md border border-[#e3ad64]/25 bg-[#1b100c]/85 px-2.5 py-1 text-xs text-[#d9c6a3]">
              <span className="max-w-[100px] truncate">{user.username}</span>
              <button
                type="button"
                onClick={onLogout}
                title="Sign out"
                aria-label="Sign out"
                className="rounded p-1 text-[#d9c6a3]/75 transition hover:bg-[#2a160f] hover:text-[#e3ad64] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="flex items-center gap-1.5 rounded-md border border-[#e3ad64]/35 bg-[#1b100c]/85 px-3 py-1.5 text-xs font-medium text-[#e3ad64] transition hover:border-[#e3ad64] hover:bg-[#2a160f] cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
