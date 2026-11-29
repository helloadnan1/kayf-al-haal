import { getBookmarks, removeBookmark } from "../utils/bookmarks";
import { useState } from "react";

export default function BookmarksModal({ onClose }) {
  const [items, setItems] = useState(() => getBookmarks());

  const handleRemove = (item) => {
    removeBookmark(item);
    setItems(getBookmarks());
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <header className="modal-panel__header">
          <h2>সংরক্ষিত আয়াত, হাদিস ও হিকমাহ</h2>
          <button
            type="button"
            className="modal-panel__close"
            onClick={onClose}
            aria-label="বন্ধ করুন"
          >
            ✕
          </button>
        </header>

        {items.length === 0 ? (
          <p className="modal-panel__empty">
            এখনো কিছু সংরক্ষণ করেননি। যেকোনো কার্ডে বুকমার্ক আইকনে ক্লিক করে
            রাখতে পারবেন।
          </p>
        ) : (
          <div className="modal-panel__list">
            {items.map((item, i) => (
              <div key={i} className="bookmark-item">
                <p className="bookmark-item__bangla">
                  {item.banglaTranslation}
                </p>
                <div className="bookmark-item__footer">
                  <span>
                    {item.bookTitle || item.title}
                    {item.author ? ` — ${item.author}` : ""}
                  </span>
                  <button
                    type="button"
                    className="bookmark-item__remove"
                    onClick={() => handleRemove(item)}
                  >
                    সরান
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}