"use client";

import { useState, useEffect } from "react";

type Message = {
  from: "user" | "ai";
  text: string;
};

export default function AIMentor() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const speak = (text: string) => {
    if (!voiceEnabled) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9; // slower, mentor-like
    utterance.pitch = 0.9;
    utterance.volume = 1;

    // Pick a calm male voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.name.toLowerCase().includes("male")) ||
      voices[0];

    if (preferred) utterance.voice = preferred;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    window.speechSynthesis.getVoices();
  }, []);

  const handleAsk = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      from: "user",
      text: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setThinking(true);

    setTimeout(() => {
      const aiText =
        "Pause. Think like an engineer.\n\n" +
        "If you cannot explain this idea without code, you haven’t understood it yet. " +
        "Now try breaking it into first principles.";

      const aiMessage: Message = {
        from: "ai",
        text: aiText,
      };

      setMessages((prev) => [...prev, aiMessage]);
      setThinking(false);
      speak(aiText);
    }, 1500);
  };

  return (
    <div
      style={{
        marginTop: 50,
        borderRadius: 16,
        border: "1px solid #1f2937",
        background: "#0b0b0b",
        padding: 28,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <p
          style={{
            color: "#34d399",
            fontSize: 12,
            letterSpacing: 2,
          }}
        >
          AI VOICE MENTOR
        </p>

        <button
          onClick={() => setVoiceEnabled(!voiceEnabled)}
          style={{
            fontSize: 12,
            background: voiceEnabled ? "#34d399" : "#222",
            color: voiceEnabled ? "#000" : "#aaa",
            padding: "6px 12px",
            borderRadius: 8,
            border: "none",
            cursor: "pointer",
          }}
        >
          {voiceEnabled ? "🔊 Voice ON" : "🔇 Voice OFF"}
        </button>
      </div>

      <h3
        style={{
          fontSize: 22,
          fontWeight: 700,
          margin: "10px 0 12px",
        }}
      >
        Babua — Engineering Mentor
      </h3>

      <p style={{ color: "#aaa", fontSize: 14, marginBottom: 16 }}>
        I don’t spoon-feed answers.  
        I train how engineers think.
      </p>

      {/* CHAT */}
      <div
        style={{
          background: "#000",
          border: "1px solid #333",
          borderRadius: 12,
          padding: 16,
          maxHeight: 260,
          overflowY: "auto",
          marginBottom: 16,
        }}
      >
        {messages.length === 0 && (
          <p style={{ color: "#666", fontSize: 14 }}>
            Ask Babua a doubt from this lesson…
          </p>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              marginBottom: 12,
              textAlign: msg.from === "user" ? "right" : "left",
            }}
          >
            <span
              style={{
                display: "inline-block",
                padding: "10px 14px",
                borderRadius: 12,
                background:
                  msg.from === "user" ? "#34d399" : "#111",
                color:
                  msg.from === "user" ? "#000" : "#ddd",
                maxWidth: "80%",
                fontSize: 14,
                whiteSpace: "pre-line",
              }}
            >
              {msg.text}
            </span>
          </div>
        ))}

        {thinking && (
          <p style={{ color: "#888", fontSize: 13 }}>
            Babua is thinking…
          </p>
        )}
      </div>

      {/* INPUT */}
      <div style={{ display: "flex", gap: 10 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Explain your doubt in words…"
          style={{
            flex: 1,
            background: "#000",
            border: "1px solid #333",
            borderRadius: 10,
            padding: "12px 14px",
            color: "#fff",
          }}
        />

        <button
          onClick={handleAsk}
          style={{
            padding: "12px 20px",
            borderRadius: 10,
            border: "none",
            background: "#34d399",
            color: "#000",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Ask
        </button>
      </div>
    </div>
  );
}
