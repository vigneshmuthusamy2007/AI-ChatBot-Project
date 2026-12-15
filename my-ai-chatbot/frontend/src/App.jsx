import { useEffect, useRef, useState } from "react";
import "./App.css";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
const STORAGE_KEY = "my-ai-chatbot-messages";

function loadMessages() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [messages, setMessages] = useState(loadMessages);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(event) {
    event.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const conversation = [...messages, { role: "user", content: text }];
    setMessages(conversation);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversation })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || `Request failed (${response.status})`);
      }

      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.reply }
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        { role: "assistant", content: `Sorry, I couldn't complete that request. ${error.message}` }
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function startNewChat() {
    if (loading) return;
    setMessages([]);
    setInput("");
    localStorage.removeItem(STORAGE_KEY);
    inputRef.current?.focus();
  }

  async function copyMessage(content) {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // Clipboard access may be unavailable in some browser contexts.
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✦</div>
          <span>My AI</span>
        </div>

        <button className="new-chat-button" onClick={startNewChat} disabled={loading}>
          <span aria-hidden="true">＋</span> New chat
        </button>

        <div className="sidebar-note">
          <span className="status-dot" />
          Your AI assistant
        </div>

        <div className="sidebar-bottom">
          Built with React and OpenAI
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <div className="eyebrow">YOUR PERSONAL ASSISTANT</div>
            <h1>AI Chat Assistant</h1>
          </div>
          <div className="online-pill"><span className="status-dot" /> Ready</div>
        </header>

        <section className="chat-area" aria-live="polite">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon">✦</div>
              <h2>What can I help you with?</h2>
              <p>Ask a question, explore an idea, or learn something new.</p>
              <div className="suggestions">
                {[
                  "Explain AI in simple words",
                  "Give me beginner coding tips",
                  "Suggest a weekend project"
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    className="suggestion"
                    onClick={() => {
                      setInput(suggestion);
                      inputRef.current?.focus();
                    }}
                  >
                    {suggestion} <span>↗</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((message, index) => (
                <article className={`message-row ${message.role}`} key={`${index}-${message.role}`}>
                  <div className="avatar">{message.role === "user" ? "You" : "✦"}</div>
                  <div className="message-content">
                    <div className="message-author">
                      {message.role === "user" ? "You" : "AI Assistant"}
                    </div>
                    <p>{message.content}</p>
                    {message.role === "assistant" && (
                      <button className="copy-button" onClick={() => copyMessage(message.content)}>
                        Copy response
                      </button>
                    )}
                  </div>
                </article>
              ))}
              {loading && (
                <article className="message-row assistant">
                  <div className="avatar">✦</div>
                  <div className="message-content">
                    <div className="message-author">AI Assistant</div>
                    <p className="thinking">Thinking<span>.</span><span>.</span><span>.</span></p>
                  </div>
                </article>
              )}
            </div>
          )}
          <div ref={bottomRef} />
        </section>

        <div className="composer-wrap">
          <form className="composer" onSubmit={sendMessage}>
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Message your AI assistant..."
              aria-label="Message your AI assistant"
              maxLength={4000}
              disabled={loading}
            />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Send message">
              {loading ? "…" : "Send ↑"}
            </button>
          </form>
          <p className="disclaimer">AI can make mistakes. Check important information.</p>
        </div>
      </main>
    </div>
  );
}
