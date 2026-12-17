import { useEffect, useState } from "react";
import { BookOpen, Sparkles, X } from "lucide-react";
import { authApi } from "../lib/api";

export default function AuthModal({ isOpen, onClose, onAuthenticated, guestBookCount = 0 }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [importGuestBooks, setImportGuestBooks] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const action = mode === "login" ? authApi.login : authApi.register;
      const data = await action(username, password);
      await onAuthenticated(data.user, {
        importGuestBooks: guestBookCount > 0 && importGuestBooks,
      });
      setUsername("");
      setPassword("");
      onClose();
    } catch (err) {
      setError(err.message || "Unable to continue. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="leather-card relative w-full max-w-md rounded-xl p-6 sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="absolute right-4 top-4 rounded-md p-1.5 text-[#d9c6a3] transition hover:bg-[#1b100c]/70 hover:text-[#f3e8d4] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5 flex flex-col items-center text-center">
          <img
            src="/iconImg.png"
            alt="Book Nook"
            className="mb-2.5 h-12 w-12 rounded-full object-cover ring-2 ring-[#e3ad64]/50 shadow"
          />
          <h2 id="auth-modal-title" className="font-display text-2xl font-semibold text-[#f3e8d4]">
            {mode === "login" ? "Open Your Account Shelf" : "Create Account Shelf"}
          </h2>
          <p className="mt-1 text-xs italic text-[#d9c6a3]">
            Sync your books to MongoDB across sessions, or keep browsing locally without an account.
          </p>
        </div>

        <div className="mb-5 grid grid-cols-2 rounded bg-[#1b100c]/75 p-1 ring-1 ring-[#e3ad64]/20">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`rounded py-1.5 text-sm font-medium transition cursor-pointer ${
              mode === "login"
                ? "bg-[#e3ad64] text-[#3a1c12] shadow"
                : "text-[#d9c6a3] hover:text-[#f3e8d4]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`rounded py-1.5 text-sm font-medium transition cursor-pointer ${
              mode === "register"
                ? "bg-[#e3ad64] text-[#3a1c12] shadow"
                : "text-[#d9c6a3] hover:text-[#f3e8d4]"
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="auth-username"
              className="mb-1.5 block text-xs uppercase tracking-[0.15em] text-[#e3ad64]"
            >
              Username
            </label>
            <input
              id="auth-username"
              type="text"
              autoComplete="username"
              required
              minLength={2}
              maxLength={32}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. reader_tanvi"
              className="w-full rounded border border-[#e3ad64]/30 bg-[#180e0a]/85 px-3.5 py-2 text-sm text-[#f3e8d4] placeholder-[#d9c6a3]/45 focus:border-[#e3ad64] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-xs uppercase tracking-[0.15em] text-[#e3ad64]"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
              minLength={4}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 4 characters"
              className="w-full rounded border border-[#e3ad64]/30 bg-[#180e0a]/85 px-3.5 py-2 text-sm text-[#f3e8d4] placeholder-[#d9c6a3]/45 focus:border-[#e3ad64] focus:outline-none"
            />
          </div>

          {guestBookCount > 0 && (
            <label className="flex items-start gap-2.5 rounded-md border border-[#e3ad64]/25 bg-[#1b100c]/65 p-3 text-xs text-[#d9c6a3] cursor-pointer">
              <input
                type="checkbox"
                checked={importGuestBooks}
                onChange={(e) => setImportGuestBooks(e.target.checked)}
                className="mt-0.5 accent-[#e3ad64]"
              />
              <span>
                Move my{" "}
                <strong className="text-[#e3ad64]">
                  {guestBookCount} {guestBookCount === 1 ? "book" : "books"}
                </strong>{" "}
                from local browser storage into this account
              </span>
            </label>
          )}

          {error && (
            <p className="rounded border border-red-400/35 bg-red-950/50 px-3 py-2 text-xs text-red-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="brass-btn font-display flex w-full items-center justify-center gap-2 rounded px-4 py-2.5 text-sm font-semibold cursor-pointer"
          >
            <BookOpen className="h-4 w-4" />
            {submitting
              ? "Opening your shelf..."
              : mode === "login"
                ? "Sign In"
                : "Create Shelf"}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-center gap-2 border-t border-[#e3ad64]/20 pt-3 text-[11px] italic text-[#d9c6a3]/80">
          <Sparkles className="h-3.5 w-3.5 text-[#e3ad64]" />
          <span>Without an account, your shelf stays saved in this browser.</span>
        </div>
      </div>
    </div>
  );
}
