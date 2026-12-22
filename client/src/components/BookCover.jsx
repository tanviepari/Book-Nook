import { useEffect, useState } from "react";

const COVER_TONES = [
  "from-[#5c2b1e] via-[#411d13] to-[#27100a]",
  "from-[#354834] via-[#263626] to-[#162116]",
  "from-[#4f3422] via-[#382316] to-[#22140c]",
  "from-[#442938] via-[#2e1a25] to-[#1b0f16]",
  "from-[#2c3a47] via-[#1d2731] to-[#11181f]",
];

function pickTone(title = "") {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = (hash * 31 + title.charCodeAt(i)) | 0;
  }
  return COVER_TONES[Math.abs(hash) % COVER_TONES.length];
}

function optimizeCoverUrl(url, compact) {
  if (!url || url.startsWith("data:")) return url;
  // Use Open Library medium thumbnails on compact shelf cells for fast loading
  if (compact && url.includes("covers.openlibrary.org/") && url.includes("-L.jpg")) {
    return url.replace("-L.jpg", "-M.jpg");
  }
  return url;
}

export default function BookCover({ title, author, coverData, className = "", compact = false }) {
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const resolvedSrc = optimizeCoverUrl(coverData, compact);

  useEffect(() => {
    setImgFailed(false);
    setImgLoaded(false);
  }, [resolvedSrc]);

  const showImage = Boolean(resolvedSrc) && !imgFailed;
  const tone = pickTone(title);

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-[4px] bg-gradient-to-br ${tone} p-3 text-center shadow-[0_10px_22px_rgba(0,0,0,0.55)] ring-1 ring-[#e3ad64]/35 ${className}`}
    >
      {/* Fallback / loading leather book cover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/50 via-white/10 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-1.5 rounded-[2px] border border-[#e3ad64]/30"
      />

      <span className="relative z-10 text-[9px] uppercase tracking-[0.22em] text-[#e3ad64]/75">
        Book Nook
      </span>

      <div className="relative z-10 my-auto px-1">
        <p
          className={`font-display font-semibold leading-snug text-[#f3e8d4] line-clamp-4 ${
            compact ? "text-xs" : "text-sm"
          }`}
        >
          {title || "Untitled"}
        </p>
      </div>

      <p
        className={`relative z-10 italic text-[#d9c6a3]/85 line-clamp-1 ${
          compact ? "text-[10px]" : "text-xs"
        }`}
      >
        {author || "Unknown Author"}
      </p>

      {/* External or uploaded cover image fades in smoothly over the placeholder */}
      {showImage && (
        <>
          {!imgLoaded && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 animate-pulse bg-[#e3ad64]/10"
            />
          )}
          <img
            src={resolvedSrc}
            alt={title}
            loading={compact ? "lazy" : "eager"}
            decoding="async"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgFailed(true)}
            className={`absolute inset-0 z-20 h-full w-full object-cover transition-all duration-300 group-hover:scale-[1.03] ${
              imgLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-0 z-30 w-2.5 bg-gradient-to-r from-black/45 via-white/10 to-transparent transition-opacity duration-300 ${
              imgLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        </>
      )}
    </div>
  );
}
