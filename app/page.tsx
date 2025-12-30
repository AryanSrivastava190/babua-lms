"use client";

import Link from "next/link";
import FeatureStrip from "./components/FeatureStrip";

export default function HomePage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: "#0a0a0a",
        color: "#ffffff",
        paddingTop: "120px",
        paddingBottom: "120px",
        paddingLeft: "40px",
        paddingRight: "40px",
        overflow: "hidden",
      }}
    >
      {/* HERO WRAPPER */}
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "1fr 420px",
          gap: "80px",
          alignItems: "center",
        }}
      >
        {/* ================= LEFT CONTENT ================= */}
        <section>
          <p
            style={{
              color: "#34d399",
              letterSpacing: 3,
              fontSize: 12,
              marginBottom: 18,
            }}
          >
            BUILT FOR SERIOUS ENGINEERS
          </p>

          <h1
            style={{
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.05,
              marginBottom: 28,
            }}
          >
            Learn Engineering
            <br />
            <span style={{ color: "#34d399" }}>
              The Professional Way
            </span>
          </h1>

          <p
            style={{
              fontSize: 18,
              lineHeight: 1.7,
              color: "#b5b5b5",
              maxWidth: 520,
              marginBottom: 48,
            }}
          >
            Babua LMS is not a content library.
            <br />
            It is a structured engineering training system focused
            on thinking, discipline and real-world depth.
          </p>

          <div style={{ display: "flex", gap: 20 }}>
            <Link
              href="/dashboard"
              style={{
                background: "#ffffff",
                color: "#000000",
                padding: "14px 30px",
                borderRadius: 10,
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Explore Courses
            </Link>

            <Link
              href="/signup"
              style={{
                border: "1px solid #2a2a2a",
                padding: "14px 30px",
                borderRadius: 10,
                color: "#ffffff",
                textDecoration: "none",
              }}
            >
              Start Learning
            </Link>
          </div>
        </section>

        {/* ================= RIGHT IMAGE CARD ================= */}
        <section
          style={{
            width: 360,
            height: 460,
            borderRadius: 18,
            overflow: "hidden",
            border: "1px solid #1f1f1f",
            backgroundColor: "#111",
            position: "relative",
          }}
        >
          {/* Glow */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(circle at top, rgba(52,211,153,0.15), transparent 70%)",
              zIndex: 0,
            }}
          />

          {/* Image */}
          <img
            src="/babua.jpg"
            alt="Instructor"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
              filter: "grayscale(100%)",
              position: "relative",
              zIndex: 1,
            }}
          />

          {/* Overlay Label */}
          <div
            style={{
              position: "absolute",
              bottom: 16,
              left: 16,
              right: 16,
              padding: "12px 14px",
              borderRadius: 12,
              background: "rgba(0,0,0,0.65)",
              border: "1px solid #2a2a2a",
              backdropFilter: "blur(6px)",
              zIndex: 2,
            }}
          >
            <p style={{ fontWeight: 600, marginBottom: 4 }}>
              Professional Instructor
            </p>
            <p style={{ fontSize: 12, color: "#9ca3af" }}>
              DSA · Systems · Engineering Thinking
            </p>
          </div>
        </section>
      </div>

      {/* FEATURE STRIP */}
      <FeatureStrip />
    </main>
  );
}
