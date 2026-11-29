import { useState } from "react";

const TYPE_LABELS = {
  ayat: "আয়াত",
  hadith: "হাদিস",
  hikmah: "হিকমাহ",
};

export default function SourceCard({ source }) {
  const [expanded, setExpanded] = useState(false);
  const typeLabel = TYPE_LABELS[source.type];

  const handleShare = async () => {
    const shareText = `${source.banglaTranslation}\n\n— ${
      source.bookTitle || source.title
    }${source.author ? ` (${source.author})` : ""}\n\n${source.url || ""}`;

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
      {typeLabel && (
        <span className={`source-card__tag source-card__tag--${source.type}`}>
          {typeLabel}
        </span>
      )}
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