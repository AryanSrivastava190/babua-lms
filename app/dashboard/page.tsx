"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

/* ---------- TYPES ---------- */
type CourseProgress = {
  id: string;
  title: string;
  totalLessons: number;
  completed: number;
};

export default function DashboardPage() {
  const router = useRouter();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [courses, setCourses] = useState<CourseProgress[]>([]);
  const [streak, setStreak] = useState(0);

  /* ---------- AUTH GUARD ---------- */
  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/login");
        return;
      }

      setCheckingAuth(false);
    };

    checkAuth();
  }, [router]);

  /* ---------- LOAD PROGRESS ---------- */
  useEffect(() => {
    if (checkingAuth) return;

    const courseList = [
      {
        id: "dsa",
        title: "Data Structures & Algorithms",
        totalLessons: 4,
      },
    ];

    const progressData = courseList.map((course) => {
      const completedLessons = JSON.parse(
        localStorage.getItem(`progress-${course.id}`) || "[]"
      );

      return {
        id: course.id,
        title: course.title,
        totalLessons: course.totalLessons,
        completed: completedLessons.length,
      };
    });

    setCourses(progressData);

    // Simple streak logic (demo)
    const today = new Date().toDateString();
    const lastDay = localStorage.getItem("last-study-day");

    if (lastDay !== today) {
      setStreak((prev) => {
        const next = prev + 1;
        localStorage.setItem("study-streak", String(next));
        localStorage.setItem("last-study-day", today);
        return next;
      });
    } else {
      const saved = Number(localStorage.getItem("study-streak") || 1);
      setStreak(saved);
    }
  }, [checkingAuth]);

  if (checkingAuth) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-black text-zinc-400">
        Verifying access…
      </main>
    );
  }

  /* ---------- STATS ---------- */
  const overallCompleted = courses.reduce((s, c) => s + c.completed, 0);
  const overallTotal = courses.reduce((s, c) => s + c.totalLessons, 0);
  const percent =
    overallTotal === 0
      ? 0
      : Math.round((overallCompleted / overallTotal) * 100);

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#000",
        color: "#fff",
        paddingTop: 120,
        paddingLeft: 40,
        paddingRight: 40,
      }}
    >
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        {/* HEADER */}
        <h1 style={{ fontSize: 42, fontWeight: 800 }}>Dashboard</h1>
        <p style={{ color: "#aaa", marginBottom: 40 }}>
          AI-guided learning progress & discipline tracking
        </p>

        {/* TOP STATS */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 24,
            marginBottom: 40,
          }}
        >
          <StatBox title="Completion" value={`${percent}%`} />
          <StatBox title="Active Streak" value={`🔥 ${streak} days`} />
          <StatBox title="AI Reviewed Lessons" value={overallCompleted} />
        </div>

        {/* COURSE PROGRESS */}
        <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 20 }}>
          Your Courses
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 24,
          }}
        >
          {courses.map((course) => {
            const p = Math.round(
              (course.completed / course.totalLessons) * 100
            );

            return (
              <div
                key={course.id}
                style={{
                  border: "1px solid #222",
                  background: "#0b0b0b",
                  borderRadius: 16,
                  padding: 24,
                }}
              >
                <h3 style={{ fontSize: 20, fontWeight: 700 }}>
                  {course.title}
                </h3>

                <p style={{ color: "#888", margin: "8px 0 14px" }}>
                  {course.completed}/{course.totalLessons} lessons completed
                </p>

                <ProgressBar percent={p} />

                <Link
                  href={`/course/${course.id}`}
                  style={{
                    display: "inline-block",
                    marginTop: 16,
                    padding: "10px 18px",
                    background: "#fff",
                    color: "#000",
                    borderRadius: 8,
                    fontWeight: 600,
                  }}
                >
                  Continue →
                </Link>
              </div>
            );
          })}
        </div>

        {/* AI INSIGHT */}
        <div
          style={{
            marginTop: 60,
            borderTop: "1px solid #222",
            paddingTop: 30,
            color: "#aaa",
            fontStyle: "italic",
          }}
        >
          🤖 AI Insight: You learn best when you write reflections in your own
          words. Keep doing this consistently.
        </div>
      </div>
    </main>
  );
}

/* ---------- COMPONENTS ---------- */

function StatBox({ title, value }: { title: string; value: any }) {
  return (
    <div
      style={{
        border: "1px solid #222",
        background: "#0b0b0b",
        borderRadius: 16,
        padding: 24,
      }}
    >
      <p style={{ fontSize: 12, color: "#34d399", letterSpacing: 2 }}>
        {title.toUpperCase()}
      </p>
      <h2 style={{ fontSize: 28, fontWeight: 800, marginTop: 10 }}>
        {value}
      </h2>
    </div>
  );
}

function ProgressBar({ percent }: { percent: number }) {
  return (
    <div
      style={{
        width: "100%",
        height: 8,
        background: "#111",
        borderRadius: 10,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${percent}%`,
          background: "#34d399",
        }}
      />
    </div>
  );
}
