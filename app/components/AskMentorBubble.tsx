"use client";

import { useState } from "react";

export default function AskMentorBubble() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState("");

  const askMentor = async () => {
    if (!question.trim()) return;
    setLoading(true);

    // 🔮 Mock AI response (replace later with real AI)
    setTimeout(() => {
      setAnswer(
        "Think about the problem from first principles. Before jumping into code, ask yourself: what decision is the system actually making?"
      );
      setLoading(false);
    }, 1200);
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setOpen(true)}
        style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          zIndex: 9999,
          background: "#34d399",
          color: "#000",
          borderRadius: 999,
          padding: "14px 20px",
          fontWeight: 700,
          boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
        }}
      >
        🤖 Ask Mentor
      </button>

      {/* Popup */}
      {open && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            zIndex: 9999,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: 420,
              background: "#0b0b0b",
              borderRadius: 20,
              border: "1px solid #222",
              padding: 24,
              color: "#fff",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>
                Ask your Mentor
              </h3>
              <button
                onClick={() => setOpen(false)}
                style={{ color: "#aaa" }}
              >
                ✕
              </button>
            </div>

            <p style={{ color: "#aaa", fontSize: 14, marginTop: 6 }}>
              Explain your doubt in words. Mentor answers in thinking-first style.
            </p>

            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Example: How should I approach dynamic programming problems?"
              style={{
                width: "100%",
                marginTop: 16,
                minHeight: 90,
                background: "#000",
                border: "1px solid #333",
                borderRadius: 12,
                padding: 12,
                color: "#fff",
              }}
            />

            <button
              onClick={askMentor}
              disabled={loading}
              style={{
                marginTop: 16,
                width: "100%",
                padding: "12px 0",
                background: "#34d399",
                borderRadius: 12,
                fontWeight: 700,
                color: "#000",
              }}
            >
              {loading ? "Thinking..." : "Ask Mentor"}
            </button>

            {answer && (
              <div
                style={{
                  marginTop: 20,
                  borderTop: "1px solid #222",
                  paddingTop: 16,
                  color: "#ddd",
                  fontSize: 15,
                  lineHeight: 1.6,
                }}
              >
                <strong style={{ color: "#34d399" }}>Mentor:</strong>
                <p style={{ marginTop: 6 }}>{answer}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
