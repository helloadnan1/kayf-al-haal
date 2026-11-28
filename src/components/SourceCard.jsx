export default function SourceCard({ source }) {
  return (
    <article className="source-card">
      <p className="source-card__arabic" dir="rtl" lang="ar">
        {source.arabicText}
      </p>
      {source.banglaTranslation && (
        <p className="source-card__bangla">{source.banglaTranslation}</p>
      )}
      <footer className="source-card__meta">
        <span>{source.bookTitle || source.title}</span>
        {source.author && (
          <>
            <span className="source-card__dot" aria-hidden="true">
              ◆
            </span>
            <span>{source.author}</span>
          </>
        )}
        {source.url && (
          <a href={source.url} target="_blank" rel="noreferrer">
            মূল উৎস দেখুন
          </a>
        )}
      </footer>
    </article>
  );
}