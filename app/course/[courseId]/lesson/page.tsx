"use client";

import { useParams, useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import AIBadge from "@/app/components/AIBadge";
import AIMentor from "@/app/components/AIMentor";


export default function LessonPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const courseId = params.courseId as string;
  const lessonNumber = Number(searchParams.get("lesson")) || 1;

  const [understood, setUnderstood] = useState("");
  const [applied, setApplied] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<null | {
    score: number;
    strength: string;
    improvement: string;
  }>(null);

  const isValid = understood.length >= 30 && applied.length >= 30;

  const handleSubmit = () => {
    setLoading(true);

    // simulate AI feedback
    setTimeout(() => {
      const feedback = {
        score: 82,
        strength:
          "Clear reasoning and good conceptual explanation. You focused on understanding rather than memorizing.",
        improvement:
          "Add a real-world scenario or edge-case thinking to strengthen your answer.",
      };

      setAiFeedback(feedback);

      // 🔒 SAVE PROGRESS (THIS IS THE LOCK MECHANISM)
      const saved = localStorage.getItem(`progress-${courseId}`);
      const completed = saved ? JSON.parse(saved) : [];

      if (!completed.includes(lessonNumber)) {
        completed.push(lessonNumber);
        localStorage.setItem(
          `progress-${courseId}`,
          JSON.stringify(completed)
        );
      }

      setLoading(false);
    }, 1200);
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#000",
        color: "#fff",
        padding: "120px 40px",
      }}
    >
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <p style={{ color: "#34d399", fontSize: 12, letterSpacing: 2 }}>
          LESSON {lessonNumber}
        </p>

        <h1
          style={{
            fontSize: 36,
            fontWeight: 800,
            margin: "12px 0 32px",
          }}
        >
          Engineering Thinking – Lesson {lessonNumber}
        </h1>

        {/* VIDEO */}
        <div
          style={{
            width: "100%",
            aspectRatio: "16 / 9",
            background: "#000",
            borderRadius: 16,
            overflow: "hidden",
            border: "1px solid #222",
            marginBottom: 40,
          }}
        >
          <iframe
            src="https://www.youtube.com/embed/cDX8GTFI24k"
            title="Lesson Video"
            allowFullScreen
            style={{ width: "100%", height: "100%", border: "none" }}
          />
        </div>
        <AIMentor />

        {/* REFLECTION */}
        <div
          style={{
            background: "#0b0b0b",
            border: "1px solid #222",
            borderRadius: 16,
            padding: 32,
          }}
        >
          <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 20 }}>
            Reflection (Mandatory)
          </h2>

          <label style={{ color: "#aaa" }}>
            What did you understand?
          </label>
          <textarea
            value={understood}
            onChange={(e) => setUnderstood(e.target.value)}
            style={textareaStyle}
          />

          <label style={{ color: "#aaa", marginTop: 20, display: "block" }}>
            How will you apply this?
          </label>
          <textarea
            value={applied}
            onChange={(e) => setApplied(e.target.value)}
            style={textareaStyle}
          />

          {!aiFeedback && (
            <button
              disabled={!isValid || loading}
              onClick={handleSubmit}
              style={{
                marginTop: 24,
                width: "100%",
                padding: 16,
                borderRadius: 12,
                fontWeight: 600,
                background: isValid ? "#34d399" : "#222",
                border: "none",
                cursor: isValid ? "pointer" : "not-allowed",
              }}
            >
              {loading ? "Evaluating..." : "Unlock Next Lesson →"}
            </button>
          )}

          {aiFeedback && (
            <div
              style={{
                marginTop: 32,
                background: "#0e0e0e",
                border: "1px solid #222",
                padding: 24,
                borderRadius: 16,
              }}
            >
             <div
  style={{
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  }}
>
  <AIBadge />
  <p
    style={{
      color: "#34d399",
      fontSize: 12,
      letterSpacing: 2,
    }}
  >
    AI FEEDBACK
  </p>
</div>

 

              <h3 style={{ marginTop: 10 }}>
                Score: {aiFeedback.score}/100
              </h3>
              <p>
                <strong>Strength:</strong> {aiFeedback.strength}
              </p>
              <p>
                <strong>Improvement:</strong> {aiFeedback.improvement}
              </p>

              <button
                onClick={() => {
                  const key = `progress-${courseId}`;
                  const existing = JSON.parse(localStorage.getItem(key) || "[]");
                
                  if (!existing.includes(lessonNumber)) {
                    existing.push(lessonNumber);
                    localStorage.setItem(key, JSON.stringify(existing));
                  }
                
                  router.push(`/course/${courseId}`);
                }}
                
                style={{
                  marginTop: 20,
                  padding: "12px 20px",
                  background: "#fff",
                  color: "#000",
                  borderRadius: 10,
                  border: "none",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Continue Course →
              </button>
            </div>
          )}
        </div>
      </div>
      
    </main>
  );
}

const textareaStyle = {
  width: "100%",
  minHeight: 120,
  marginTop: 10,
  padding: 12,
  background: "#000",
  color: "#fff",
  borderRadius: 10,
  border: "1px solid #333",
};

