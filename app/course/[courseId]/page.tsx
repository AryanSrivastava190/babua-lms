"use client";

import Link from "next/link";

const lessons = [1, 2, 3, 4];

export default function CourseDetailPage({
  params,
}: {
  params: { courseId: string };
}) {
  const courseId = params.courseId;

  const completedLessons =
    typeof window !== "undefined"
      ? JSON.parse(localStorage.getItem(`progress-${courseId}`) || "[]")
      : [];

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#000",
        color: "#fff",
        paddingTop: "120px",
        paddingLeft: "40px",
        paddingRight: "40px",
      }}
    >
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        {/* HEADER */}
        <h1 style={{ fontSize: 36, fontWeight: 800 }}>
          Data Structures & Algorithms
        </h1>

        <p style={{ color: "#aaa", marginTop: 8, marginBottom: 40 }}>
          AI-guided learning with mandatory reflection before progress.
        </p>

        {/* LESSON LIST */}
        {lessons.map((lesson) => {
          const isUnlocked =
            lesson === 1 || completedLessons.includes(lesson - 1);

          return (
            <div
              key={lesson}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: 22,
                marginBottom: 18,
                borderRadius: 14,
                border: "1px solid #222",
                background: isUnlocked ? "#0b0b0b" : "#050505",
                opacity: isUnlocked ? 1 : 0.45,
              }}
            >
              <div>
                <p style={{ fontSize: 18, fontWeight: 600 }}>
                  Lesson {lesson}
                </p>

                {!isUnlocked && (
                  <p
                    style={{
                      marginTop: 6,
                      fontSize: 13,
                      color: "#666",
                    }}
                  >
                    🔒 Complete previous lesson & AI review to unlock
                  </p>
                )}
              </div>

              {isUnlocked ? (
                <Link
                  href={`/course/${courseId}/lesson?lesson=${lesson}`}
                  style={{
                    padding: "10px 18px",
                    background: "#34d399",
                    color: "#000",
                    borderRadius: 10,
                    fontWeight: 700,
                  }}
                >
                  Start →
                </Link>
              ) : (
                <span
                  style={{
                    fontSize: 20,
                    color: "#666",
                  }}
                >
                  🔒
                </span>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}
