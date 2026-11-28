import { useState } from "react";

export default function SourceCard({ source }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className="source-card">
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

      <footer className="source-card__signoff">
        <span className="source-card__book">
          {source.bookTitle || source.title}
        </span>
        {source.author && (
          <span className="source-card__author">— {source.author}</span>
        )}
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
      </footer>
    </article>
  );
}