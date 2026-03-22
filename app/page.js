"use client";

import { useState, useRef, useEffect } from "react";

const QUICK_CHIPS = [
  "🏆 Who won IPL 2025?",
  "💰 Costliest players",
  "🔥 Best squad?",
  "📅 When does it start?",
  "⭐ Virat Kohli's team",
];

const EMPTY_CARDS = [
  { emoji: "🏏", text: "Who are the strongest teams in IPL 2026?" },
  { emoji: "💰", text: "Cameron Green ka kitna price tha?" },
  { emoji: "🔄", text: "Which big trades happened before the auction?" },
  { emoji: "🏟️", text: "Where is the IPL 2026 final being played?" },
];

function formatMessage(text) {
  // Bold text
  let formatted = text.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  // Bullets
  formatted = formatted.replace(/^[•\-] (.+)$/gm, "<li>$1</li>");
  formatted = formatted.replace(/((<li>.*<\/li>\n?)+)/g, "<ul>$1</ul>");
  // Line breaks
  formatted = formatted.replace(/\n/g, "<br/>");
  return formatted;
}

function isTeamImagePrompt(text) {
  return /(team|squad|photo|poster|pic|image)/i.test(text || "") &&
    /(rcb|virat|kohli|csk|dhoni|mi|mumbai|kkr|kolkata|dc|delhi|srh|hyderabad|rr|rajasthan|pbks|punjab|lsg|lucknow|gt|gujarat)/i.test(text || "");
}

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingImageRequest, setPendingImageRequest] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const userText = (text || input).trim();
    if (!userText || loading) return;

    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "50px";

    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setLoading(true);
    setPendingImageRequest(isTeamImagePrompt(userText));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await res.json();
      if (data.message) {
        const botMessage = {
          role: "assistant",
          content: data.message,
          image: data.image
            ? `data:${data.image.mimeType};base64,${data.image.data}`
            : data.imageUrl || null,
          imageSource: data.imageSource || null,
          imageSourceLabel: data.imageSourceLabel || null,
          officialSources: data.officialSources || [],
        };
        setMessages([...newMessages, botMessage]);
      } else {
        setMessages([...newMessages, { role: "assistant", content: "Yaar, something went wrong! Try again 🏏" }]);
      }
    } catch {
      setMessages([...newMessages, { role: "assistant", content: "Connection dropped! Check your internet and try again 😅" }]);
    } finally {
      setLoading(false);
      setPendingImageRequest(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleTextareaChange = (e) => {
    setInput(e.target.value);
    const ta = e.target;
    ta.style.height = "50px";
    ta.style.height = Math.min(ta.scrollHeight, 140) + "px";
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="logo">🏏</div>
        <div className="header-text">
          <h1>CRICBOT</h1>
          <p>IPL 2026 Expert · Powered by AI</p>
        </div>
        <div className="live-badge">
          <span className="live-dot" />
          IPL 2026
        </div>
      </header>

      {/* Quick chips */}
      <div className="chips-bar">
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            className="chip"
            onClick={() => sendMessage(chip)}
            disabled={loading}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="messages">
        {messages.length === 0 && !loading && (
          <div className="empty-state">
            <div className="empty-icon">🏆</div>
            <h2>TATA IPL 2026</h2>
            <p>
              Ask me anything about IPL 2026 — squads, auctions, players,
              predictions, rivalries, or anything cricket!
            </p>
            <div className="empty-grid">
              {EMPTY_CARDS.map((card) => (
                <button
                  key={card.text}
                  className="empty-card"
                  onClick={() => sendMessage(card.text)}
                >
                  <span className="card-emoji">{card.emoji}</span>
                  <span className="card-text">{card.text}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role === "user" ? "user" : "bot"}`}>
            <div className={`avatar ${msg.role === "user" ? "user" : "bot"}`}>
              {msg.role === "user" ? "👤" : "🏏"}
            </div>
            <div className="bubble">
              <div
                dangerouslySetInnerHTML={{
                  __html: formatMessage(msg.content),
                }}
              />
              {msg.image && (
                <>
                  <img
                    src={msg.image}
                    alt="Team visual"
                    style={{
                      marginTop: "10px",
                      width: "100%",
                      borderRadius: "12px",
                      border: "1px solid rgba(255,255,255,0.15)",
                    }}
                  />
                  {msg.imageSource && (
                    <a
                      href={msg.imageSource}
                      target="_blank"
                      rel="noreferrer"
                      className="image-source"
                    >
                      Source: {msg.imageSourceLabel || "Official page"}
                    </a>
                  )}
                </>
              )}
              {!msg.image && Array.isArray(msg.officialSources) && msg.officialSources.length > 0 && (
                <div className="official-sources">
                  {msg.officialSources.map((source) => (
                    <a key={source} href={source} target="_blank" rel="noreferrer" className="image-source">
                      Official source
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="message bot">
            <div className="avatar bot">🏏</div>
            <div className="bubble bot">
              {pendingImageRequest && (
                <div className="image-skeleton" aria-label="Generating team poster">
                  <div className="image-skeleton-shimmer" />
                </div>
              )}
              <div className="typing">
                <span /><span /><span />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="input-area">
        <div className="input-row">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder="Ask about teams, players, auctions, predictions..."
            disabled={loading}
            rows={1}
          />
          <button
            className="send-btn"
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
          >
            🏏
          </button>
        </div>
        <p className="input-hint">Press Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}
