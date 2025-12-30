"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function CoursesPage() {
  const courseId = "dsa";
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(`progress-${courseId}`);
    if (saved) {
      setCompletedLessons(JSON.parse(saved));
    }
  }, []);

  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: "#000",
        color: "#fff",
        paddingTop: "120px",
        paddingLeft: "40px",
        paddingRight: "40px",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* HEADER */}
        <h1 style={{ fontSize: 42, fontWeight: 800, marginBottom: 12 }}>
          Courses
        </h1>

        <p
          style={{
            color: "#aaa",
            fontSize: 18,
            maxWidth: 700,
            marginBottom: 48,
          }}
        >
          Deep-dive engineering courses designed for clarity, discipline
          and real-world thinking — not surface learning.
        </p>

        {/* COURSE GRID */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 24,
          }}
        >
          {/* COURSE CARD */}
          <div
            style={{
              border: "1px solid #222",
              borderRadius: 16,
              padding: 24,
              backgroundColor: "#0b0b0b",
            }}
          >
            <p
              style={{
                color: "#34d399",
                fontSize: 12,
                letterSpacing: 2,
                marginBottom: 8,
              }}
            >
              CORE ENGINEERING
            </p>

            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>
              Data Structures & Algorithms
            </h2>

            <p style={{ color: "#999", fontSize: 15, marginBottom: 16 }}>
              Master DSA with structured problem-solving patterns,
              intuition building and interview readiness.
            </p>

            <p style={{ color: "#666", fontSize: 14, marginBottom: 20 }}>
              Progress: {completedLessons.length} lesson(s) completed
            </p>

            <Link
              href={`/course/${courseId}`}
              style={{
                display: "inline-block",
                padding: "12px 20px",
                backgroundColor: "#fff",
                color: "#000",
                borderRadius: 10,
                fontWeight: 600,
              }}
            >
              Open Course →
            </Link>
          </div>

          {/* PLACEHOLDER */}
          <div
            style={{
              border: "1px dashed #333",
              borderRadius: 16,
              padding: 24,
              color: "#666",
            }}
          >
            More courses coming soon…
          </div>
        </div>
      </div>
    </main>
  );
}
