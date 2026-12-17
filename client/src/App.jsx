import { useCallback, useEffect, useState } from "react";
import { authApi, booksApi, getStoredUser, setStoredUser } from "./lib/api";
import {
  addGuestBook,
  clearGuestBooks,
  getGuestBooks,
  removeGuestBook,
  updateGuestBookNotes,
} from "./lib/guestShelf";
import AuthModal from "./components/AuthModal";
import Navbar from "./components/Navbar";
import FireplaceShelf from "./components/FireplaceShelf";
import FindBookView from "./components/FindBookView";
import BookDetailModal from "./components/BookDetailModal";
import AddBookModal from "./components/AddBookModal";

export default function App() {
  const [user, setUser] = useState(() => getStoredUser());
  const [checkingSession, setCheckingSession] = useState(Boolean(getStoredUser()));
  const [activeView, setActiveView] = useState("home");

  const [books, setBooks] = useState(() => (getStoredUser() ? [] : getGuestBooks()));
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [shelfError, setShelfError] = useState("");

  const [selectedBook, setSelectedBook] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Chat history lives strictly in frontend state (clears on refresh or New Chat)
  const [chatMessages, setChatMessages] = useState([]);

  const loadAccountBooks = useCallback(async () => {
    setLoadingBooks(true);
    setShelfError("");
    try {
      const data = await booksApi.list();
      setBooks(data.books || []);
    } catch (err) {
      if (err.status === 401) {
        setStoredUser(null);
        setUser(null);
        setBooks(getGuestBooks());
      } else {
        setShelfError(err.message || "Could not load your bookshelf.");
      }
    } finally {
      setLoadingBooks(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!user) {
        setBooks(getGuestBooks());
        setCheckingSession(false);
        return;
      }
      try {
        const res = await authApi.me();
        if (!active) return;
        setStoredUser(res.user);
        setUser(res.user);
        await loadAccountBooks();
      } catch {
        if (!active) return;
        setStoredUser(null);
        setUser(null);
        setBooks(getGuestBooks());
      } finally {
        if (active) setCheckingSession(false);
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, []); // run once on mount

  async function handleAuthenticated(nextUser, { importGuestBooks = false } = {}) {
    const guestBooks = importGuestBooks ? getGuestBooks() : [];

    setStoredUser(nextUser);
    setUser(nextUser);
    setChatMessages([]);
    setShelfError("");

    if (guestBooks.length > 0) {
      for (const gb of [...guestBooks].reverse()) {
        try {
          await booksApi.create({
            title: gb.title,
            author: gb.author,
            published: gb.published,
            description: gb.description,
            genres: gb.genres,
            coverData: gb.coverData,
            source: gb.source,
            aiReason: gb.aiReason,
            notes: gb.notes,
          });
        } catch {
          // Ignore 409 duplicates or transient import issues per book
        }
      }
      clearGuestBooks();
    }

    await loadAccountBooks();
  }

  function handleLogout() {
    setStoredUser(null);
    setUser(null);
    setBooks(getGuestBooks());
    setChatMessages([]);
    setSelectedBook(null);
    setIsAddModalOpen(false);
    setShelfError("");
    setActiveView("home");
  }

  async function handleAddBook(payload) {
    if (user) {
      const data = await booksApi.create(payload);
      setBooks((prev) => [data.book, ...prev]);
      return data.book;
    }

    const localBook = addGuestBook(payload);
    setBooks((prev) => [localBook, ...prev]);
    return localBook;
  }

  async function handleRemoveBook(bookId) {
    if (user) {
      await booksApi.remove(bookId);
    } else {
      removeGuestBook(bookId);
    }
    setBooks((prev) => prev.filter((b) => b.id !== bookId));
  }

  async function handleUpdateNotes(bookId, notes) {
    if (user) {
      const data = await booksApi.updateNotes(bookId, notes);
      setBooks((prev) => prev.map((b) => (b.id === bookId ? data.book : b)));
      setSelectedBook(data.book);
      return data.book;
    }

    const updated = updateGuestBookNotes(bookId, notes);
    setBooks((prev) => prev.map((b) => (b.id === bookId ? updated : b)));
    setSelectedBook(updated);
    return updated;
  }

  if (checkingSession) {
    return (
      <div className="study-backdrop flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#e3ad64]/25 border-t-[#e3ad64]" />
          <p className="text-sm italic text-[#d9c6a3]">Lighting the hearth...</p>
        </div>
      </div>
    );
  }

  const guestBookCount = user ? 0 : books.length;

  return (
    <div className="study-backdrop min-h-screen pb-10">
      <Navbar
        user={user}
        activeView={activeView}
        onNavigate={setActiveView}
        bookCount={books.length}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {shelfError && (
        <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6">
          <div className="rounded-lg border border-red-400/35 bg-red-950/60 px-4 py-2.5 text-xs text-red-200">
            {shelfError}
          </div>
        </div>
      )}

      {activeView === "home" ? (
        <FireplaceShelf
          user={user}
          books={books}
          loading={loadingBooks}
          onSelectBook={setSelectedBook}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          onFindBook={() => setActiveView("discover")}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
        />
      ) : (
        <FindBookView
          shelfBooks={books}
          messages={chatMessages}
          setMessages={setChatMessages}
          onAddToShelf={handleAddBook}
          onBackToShelf={() => setActiveView("home")}
        />
      )}

      <BookDetailModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
        onRemove={handleRemoveBook}
        onUpdateNotes={handleUpdateNotes}
      />

      <AddBookModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddBook={handleAddBook}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
        guestBookCount={guestBookCount}
      />
    </div>
  );
}
