const GOOGLE_BOOKS_BASE = "https://www.googleapis.com/books/v1/volumes";
const OPEN_LIBRARY_SEARCH = "https://openlibrary.org/search.json";

function toHttps(url) {
  if (!url) return "";
  return url.replace(/^http:\/\//i, "https://");
}

function mapVolume(item) {
  const info = item?.volumeInfo || {};
  const imageLinks = info.imageLinks || {};
  const rawCover =
    imageLinks.medium ||
    imageLinks.small ||
    imageLinks.thumbnail ||
    imageLinks.smallThumbnail ||
    "";

  const published = info.publishedDate ? String(info.publishedDate).slice(0, 4) : "Unknown";

  return {
    title: info.title || "",
    author: Array.isArray(info.authors) && info.authors.length ? info.authors.join(", ") : "",
    published,
    description: info.description || "",
    genres: Array.isArray(info.categories) ? info.categories.slice(0, 3) : [],
    coverData: toHttps(rawCover),
  };
}

async function fetchJsonWithTimeout(url, timeoutMs = 4000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function lookupOpenLibraryCover(title, author) {
  const cleanTitle = (title || "").trim();
  const cleanAuthor = (author || "").trim();
  if (!cleanTitle) return "";

  const searchVariants = [];
  if (cleanAuthor) {
    const strictParams = new URLSearchParams({
      title: cleanTitle,
      author: cleanAuthor,
      limit: "5",
      fields: "title,author_name,cover_i,isbn",
    });
    searchVariants.push(`${OPEN_LIBRARY_SEARCH}?${strictParams.toString()}`);
  }

  const broadParams = new URLSearchParams({
    q: cleanAuthor ? `${cleanTitle} ${cleanAuthor}` : cleanTitle,
    limit: "5",
    fields: "title,author_name,cover_i,isbn",
  });
  searchVariants.push(`${OPEN_LIBRARY_SEARCH}?${broadParams.toString()}`);

  for (const url of searchVariants) {
    const data = await fetchJsonWithTimeout(url, 4500);
    const docs = data?.docs || [];
    const withCoverId = docs.find((d) => d?.cover_i);
    if (withCoverId) {
      return `https://covers.openlibrary.org/b/id/${withCoverId.cover_i}-L.jpg?default=false`;
    }
    const withIsbn = docs.find((d) => Array.isArray(d?.isbn) && d.isbn[0]);
    if (withIsbn) {
      return `https://covers.openlibrary.org/b/isbn/${withIsbn.isbn[0]}-L.jpg?default=false`;
    }
  }

  return "";
}

/**
 * Looks up a book cover URL, trying Google Books first (when available/keyed)
 * and falling back to Open Library Search + Covers API.
 */
export async function lookupGoogleBookCover(title, author) {
  if (!title) return "";

  if (process.env.GOOGLE_BOOKS_API_KEY) {
    const queryParts = [`intitle:${title}`];
    if (author) queryParts.push(`inauthor:${author}`);

    const params = new URLSearchParams({
      q: queryParts.join(" "),
      maxResults: "1",
      printType: "books",
      key: process.env.GOOGLE_BOOKS_API_KEY,
    });

    const data = await fetchJsonWithTimeout(`${GOOGLE_BOOKS_BASE}?${params.toString()}`, 3000);
    const cover = data?.items?.[0] ? mapVolume(data.items[0]).coverData : "";
    if (cover) return cover;
  }

  return await lookupOpenLibraryCover(title, author);
}

export async function searchGoogleBooks(query, maxResults = 5) {
  if (!query || !query.trim()) return [];

  const params = new URLSearchParams({
    q: query.trim(),
    maxResults: String(maxResults),
    printType: "books",
  });

  if (process.env.GOOGLE_BOOKS_API_KEY) {
    params.set("key", process.env.GOOGLE_BOOKS_API_KEY);
  }

  const data = await fetchJsonWithTimeout(`${GOOGLE_BOOKS_BASE}?${params.toString()}`, 4000);
  if (data?.items?.length) {
    return data.items.map(mapVolume).filter((b) => b.title);
  }

  // Fallback to Open Library search if Google Books is rate-limited
  const olParams = new URLSearchParams({
    q: query.trim(),
    limit: String(maxResults),
    fields: "title,author_name,first_publish_year,cover_i,subject",
  });
  const olData = await fetchJsonWithTimeout(`${OPEN_LIBRARY_SEARCH}?${olParams.toString()}`, 4500);
  return (olData?.docs || [])
    .filter((d) => d?.title)
    .map((d) => ({
      title: d.title,
      author: Array.isArray(d.author_name) ? d.author_name.join(", ") : "",
      published: d.first_publish_year ? String(d.first_publish_year) : "Unknown",
      description: "",
      genres: Array.isArray(d.subject) ? d.subject.slice(0, 3) : [],
      coverData: d.cover_i
        ? `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg?default=false`
        : "",
    }));
}
