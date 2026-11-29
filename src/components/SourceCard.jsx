import { useState } from "react";
import { isBookmarked, toggleBookmark } from "../utils/bookmarks";

const TYPE_LABELS = {
  ayat: "আয়াত",
  hadith: "হাদিস",
  hikmah: "হিকমাহ",
};

export default function SourceCard({ source }) {
  const [expanded, setExpanded] = useState(false);
  const [saved, setSaved] = useState(() => isBookmarked(source));
  const typeLabel = TYPE_LABELS[source.type];

  const handleBookmark = () => {
    const nowSaved = toggleBookmark(source);
    setSaved(nowSaved);
  };

const handleShare = async () => {
  const refParts = [];
  if (source.surahName) {
    refParts.push(`${source.surahName}, আয়াত ${source.ayahNumber}`);
  }
  if (source.hadithSource) {
    refParts.push(`বর্ণনায়: ${source.hadithSource}`);
  }
  refParts.push(source.bookTitle || source.title);
  if (source.author) {
    refParts.push(source.author);
  }

  const shareText = `${source.banglaTranslation}\n\n— ${refParts.join(" | ")}`;

  if (navigator.share) {
    try {
      await navigator.share({ text: shareText });
    } catch {
      // ব্যবহারকারী শেয়ার বাতিল করলে কিছু করার দরকার নেই
    }
  } else {
    const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  }
};

  return (
    <article className="source-card">
      <div className="source-card__top">
        {typeLabel && (
          <span
            className={`source-card__tag source-card__tag--${source.type}`}
          >
            {typeLabel}
          </span>
        )}
        <button
          type="button"
          className={`source-card__bookmark ${
            saved ? "source-card__bookmark--active" : ""
          }`}
          onClick={handleBookmark}
          aria-label={saved ? "বুকমার্ক সরান" : "সংরক্ষণ করুন"}
        >
          <svg viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8">
            <path d="M6 3.5h12a1 1 0 011 1V21l-7-4-7 4V4.5a1 1 0 011-1z" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div className="source-card__arabic-wrap">
        <p
          className={`source-card__arabic ${
            expanded ? "source-card__arabic--expanded" : ""
          }`}
          dir="rtl"
          lang="ar"
        >
          {source.arabicText}
        </p>
        {!expanded && (
          <button
            type="button"
            className="source-card__expand"
            onClick={() => setExpanded(true)}
          >
            আরও দেখুন
          </button>
        )}
        {expanded && (
          <button
            type="button"
            className="source-card__expand"
            onClick={() => setExpanded(false)}
          >
            সংক্ষিপ্ত করুন
          </button>
        )}
      </div>

      {source.banglaTranslation && (
        <p className="source-card__bangla">{source.banglaTranslation}</p>
      )}

      {(source.surahName || source.hadithSource) && (
        <p className="source-card__ref">
          {source.surahName &&
            `${source.surahName}, আয়াত ${source.ayahNumber}`}
          {source.hadithSource && `সহীহ/বর্ণনা: ${source.hadithSource}`}
        </p>
      )}

      <footer className="source-card__signoff">
        <span className="source-card__book">
          {source.bookTitle || source.title}
        </span>
        {source.author && (
          <span className="source-card__author">— {source.author}</span>
        )}

        <div className="source-card__actions">
          {source.url && (
            <a
              className="source-card__link"
              href={source.url}
              target="_blank"
              rel="noreferrer"
            >
              মূল সোর্স দেখুন
            </a>
          )}
          <button
            type="button"
            className="source-card__share"
            onClick={handleShare}
          >
            শেয়ার করুন
          </button>
        </div>
      </footer>
    </article>
  );
}