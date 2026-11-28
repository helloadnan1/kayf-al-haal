import { useState } from "react";
import ChatWindow from "./components/ChatWindow";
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
        <img src="/logo.svg" alt="কাইফ আল হাল লোগো" className="app-header__logo" />
      </header>
      <ChatWindow messages={messages} loading={loading} onSend={sendMessage} />
    </div>
  );
}