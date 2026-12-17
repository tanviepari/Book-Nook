const GUEST_SHELF_KEY = "booknook_guest_shelf_v2";

export function getGuestBooks() {
  try {
    const raw = localStorage.getItem(GUEST_SHELF_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveGuestBooks(books) {
  localStorage.setItem(GUEST_SHELF_KEY, JSON.stringify(books));
}

export function addGuestBook(payload) {
  const title = (payload.title || "").trim();
  const author = (payload.author || "").trim();

  if (!title || !author) {
    throw new Error("Both title and author are required.");
  }

  const existing = getGuestBooks();
  const duplicate = existing.find(
    (b) =>
      b.title.trim().toLowerCase() === title.toLowerCase() &&
      b.author.trim().toLowerCase() === author.toLowerCase()
  );

  if (duplicate) {
    const err = new Error(`"${duplicate.title}" is already on your shelf.`);
    err.status = 409;
    throw err;
  }

  const newBook = {
    id:
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    author,
    published: (payload.published || "Unknown").trim() || "Unknown",
    description: (payload.description || "").trim(),
    genres: Array.isArray(payload.genres) ? payload.genres.slice(0, 5) : [],
    coverData: (payload.coverData || "").trim(),
    source: payload.source === "ai" ? "ai" : "manual",
    aiReason: (payload.aiReason || "").trim(),
    notes: (payload.notes || "").trim(),
    createdAt: new Date().toISOString(),
  };

  const next = [newBook, ...existing];
  saveGuestBooks(next);
  return newBook;
}

export function updateGuestBookNotes(id, notes) {
  const existing = getGuestBooks();
  const idx = existing.findIndex((b) => b.id === id);
  if (idx === -1) {
    throw new Error("Book not found on your local shelf.");
  }
  const updated = {
    ...existing[idx],
    notes: String(notes || "").trim().slice(0, 2000),
  };
  const next = [...existing];
  next[idx] = updated;
  saveGuestBooks(next);
  return updated;
}

export function removeGuestBook(id) {
  const existing = getGuestBooks();
  const next = existing.filter((b) => b.id !== id);
  saveGuestBooks(next);
}

export function clearGuestBooks() {
  localStorage.removeItem(GUEST_SHELF_KEY);
}
