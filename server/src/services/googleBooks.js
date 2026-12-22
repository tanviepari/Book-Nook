const GOOGLE_BOOKS_BASE = "https://www.googleapis.com/books/v1/volumes";
const OPEN_LIBRARY_SEARCH = "https://openlibrary.org/search.json";
const COVER_CACHE_MAX = 500;
const coverCache = new Map();

function setCachedCover(key, value) {
  if (coverCache.size >= COVER_CACHE_MAX) {
    const oldestKey = coverCache.keys().next().value;
    coverCache.delete(oldestKey);
  }
  coverCache.set(key, value);
}

function toHttps(url) {
  if (!url) return "";
  return url.replace(/^http:\/\//i, "https://");
}

function mapVolume(item) {
  const info = item?.volumeInfo || {};
  const imageLinks = info.imageLinks || {};
  const rawCover =
    imageLinks.thumbnail ||
    imageLinks.smallThumbnail ||
    imageLinks.medium ||
    imageLinks.small ||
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

async function fetchJsonWithTimeout(url, timeoutMs = 2800) {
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

function extractOpenLibraryCover(data) {
  const docs = data?.docs || [];
  const withCoverId = docs.find((d) => d?.cover_i);
  if (withCoverId) {
    return `https://covers.openlibrary.org/b/id/${withCoverId.cover_i}-M.jpg?default=false`;
  }
  const withIsbn = docs.find((d) => Array.isArray(d?.isbn) && d.isbn[0]);
  if (withIsbn) {
    return `https://covers.openlibrary.org/b/isbn/${withIsbn.isbn[0]}-M.jpg?default=false`;
  }
  return "";
}

async function lookupOpenLibraryCover(title, author) {
  const cleanTitle = (title || "").trim();
  const cleanAuthor = (author || "").trim();
  if (!cleanTitle) return "";

  const broadUrl = `${OPEN_LIBRARY_SEARCH}?${new URLSearchParams({
    q: cleanAuthor ? `${cleanTitle} ${cleanAuthor}` : cleanTitle,
    limit: "5",
    fields: "cover_i,isbn",
  }).toString()}`;

  if (!cleanAuthor) {
    const data = await fetchJsonWithTimeout(broadUrl, 2800);
    return extractOpenLibraryCover(data);
  }

  const strictUrl = `${OPEN_LIBRARY_SEARCH}?${new URLSearchParams({
    title: cleanTitle,
    author: cleanAuthor,
    limit: "5",
    fields: "cover_i,isbn",
  }).toString()}`;

  // Run strict and broad queries in parallel so fallback adds zero extra wait time
  const [strictData, broadData] = await Promise.all([
    fetchJsonWithTimeout(strictUrl, 2800),
    fetchJsonWithTimeout(broadUrl, 2800),
  ]);

  return extractOpenLibraryCover(strictData) || extractOpenLibraryCover(broadData);
}

/**
 * Looks up a book cover URL (medium-sized for fast loading), using an in-memory cache,
 * optional keyed Google Books API, and Open Library Search + Covers API fallback.
 */
export async function lookupGoogleBookCover(title, author) {
  if (!title) return "";

  const cacheKey = `${title.trim().toLowerCase()}::${(author || "").trim().toLowerCase()}`;
  if (coverCache.has(cacheKey)) {
    return coverCache.get(cacheKey);
  }

  let cover = "";
  if (process.env.GOOGLE_BOOKS_API_KEY) {
    const queryParts = [`intitle:${title}`];
    if (author) queryParts.push(`inauthor:${author}`);

    const params = new URLSearchParams({
      q: queryParts.join(" "),
      maxResults: "1",
      printType: "books",
      key: process.env.GOOGLE_BOOKS_API_KEY,
    });

    const data = await fetchJsonWithTimeout(`${GOOGLE_BOOKS_BASE}?${params.toString()}`, 2500);
    cover = data?.items?.[0] ? mapVolume(data.items[0]).coverData : "";
  }

  if (!cover) {
    cover = await lookupOpenLibraryCover(title, author);
  }

  if (cover) {
    setCachedCover(cacheKey, cover);
  }
  return cover;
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

  const data = await fetchJsonWithTimeout(`${GOOGLE_BOOKS_BASE}?${params.toString()}`, 3000);
  if (data?.items?.length) {
    return data.items.map(mapVolume).filter((b) => b.title);
  }

  const olParams = new URLSearchParams({
    q: query.trim(),
    limit: String(maxResults),
    fields: "title,author_name,first_publish_year,cover_i,subject",
  });
  const olData = await fetchJsonWithTimeout(`${OPEN_LIBRARY_SEARCH}?${olParams.toString()}`, 3000);
  return (olData?.docs || [])
    .filter((d) => d?.title)
    .map((d) => ({
      title: d.title,
      author: Array.isArray(d.author_name) ? d.author_name.join(", ") : "",
      published: d.first_publish_year ? String(d.first_publish_year) : "Unknown",
      description: "",
      genres: Array.isArray(d.subject) ? d.subject.slice(0, 3) : [],
      coverData: d.cover_i
        ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg?default=false`
        : "",
    }));
}
