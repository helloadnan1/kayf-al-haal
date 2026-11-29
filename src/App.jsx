import { useState, useEffect } from "react";
import ChatWindow from "./components/ChatWindow";
import BookmarksModal from "./components/BookmarksModal";
import "./App.css";

export default function App() {
  const [messages, setMessages] = useState([
    {
      role: "bot",
      reply:
        "আসসালামু আলাইকুম। কেমন আছেন? আপনার মনের অবস্থা, জীবনের কোনো সমস্যা বা জানতে চাওয়া বিষয়ে লিখুন — প্রাসঙ্গিক আয়াত, হাদিস ও হিকমাহ খুঁজে দেব।",
      sources: [],
    },
  ]);
  const [loading, setLoading] = useState(false);

  const [isDark, setIsDark] = useState(false); // ← ডার্ক মোড সাময়িক বন্ধ, আগের লজিক কমেন্টে রাখা হলো
  // const [isDark, setIsDark] = useState(() => {
  //   const saved = localStorage.getItem("kayf-theme");
  //   if (saved) return saved === "dark";
  //   return window.matchMedia("(prefers-color-scheme: dark)").matches;
  // });

  const [showBookmarks, setShowBookmarks] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      isDark ? "dark" : "light"
    );
    localStorage.setItem("kayf-theme", isDark ? "dark" : "light");
  }, [isDark]);

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return;

    setMessages((prev) => [...prev, { role: "user", text }]);
    setLoading(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "কিছু একটা সমস্যা হয়েছে");
      }

      setMessages((prev) => [
        ...prev,
        { role: "bot", reply: data.reply, sources: data.sources || [] },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          reply: `দুঃখিত, একটা সমস্যা হয়েছে: ${err.message}`,
          sources: [],
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__pattern" aria-hidden="true" />
        <div className="app-header__text">
          <h1>কাইফ আল হাল?</h1>
          <p>জীবনের প্রতিটি অবস্থায় আয়াত, হাদিস ও হিকমাহর সন্ধানে</p>
        </div>

        <button
          type="button"
          className="bookmarks-toggle"
          onClick={() => setShowBookmarks(true)}
          aria-label="সংরক্ষিত দেখুন"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path
              d="M6 3.5h12a1 1 0 011 1V21l-7-4-7 4V4.5a1 1 0 011-1z"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <button
          type="button"
          className="theme-toggle"
          onClick={() => setIsDark((d) => !d)}
          aria-label={isDark ? "লাইট মোড চালু করুন" : "ডার্ক মোড চালু করুন"}
        >
          {isDark ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="12" cy="12" r="4.2" />
              <path
                d="M12 2.5v2.2M12 19.3v2.2M4.2 4.2l1.6 1.6M18.2 18.2l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.2 19.8l1.6-1.6M18.2 5.8l1.6-1.6"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.5 14.5a8.5 8.5 0 11-9-13 7 7 0 009 13z" />
            </svg>
          )}
        </button>
        <img
          src="/logo.svg"
          alt="কাইফ আল হাল লোগো"
          className="app-header__logo"
        />
      </header>
      <ChatWindow messages={messages} loading={loading} onSend={sendMessage} />
      {showBookmarks && (
        <BookmarksModal onClose={() => setShowBookmarks(false)} />
      )}
    </div>
  );
}