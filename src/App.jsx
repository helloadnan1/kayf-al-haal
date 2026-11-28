import { useState } from "react";
import ChatWindow from "./components/ChatWindow";
import "./App.css";

export default function App() {
  const [messages, setMessages] = useState([
    {
      role: "bot",
      reply:
        "আসসালামু আলাইকুম। আপনার মনের অবস্থা, কোনো টপিক, বা জানতে চাওয়া বিষয় লিখুন — প্রাসঙ্গিক আয়াত, হাদিস ও হিকমত খুঁজে দেব।",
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
        <h1>কাফ</h1>
        <p>আয়াত, হাদিস ও হিকমতের সন্ধানে</p>
      </header>
      <ChatWindow messages={messages} loading={loading} onSend={sendMessage} />
    </div>
  );
}