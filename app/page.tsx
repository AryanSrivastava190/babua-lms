"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import MentorTeaser from "./components/MentorTeaser";

export default function HomePage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: "#000",
        color: "#fff",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* AMBIENT MOVING BACKGROUND */}
      <motion.div
        initial={{ opacity: 0.2 }}
        animate={{ opacity: [0.15, 0.3, 0.15] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 30% 30%, rgba(52,211,153,0.25), transparent 60%)",
          zIndex: 0,
        }}
      />

      {/* MAIN CONTENT */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          paddingTop: 140,
          paddingLeft: 40,
          paddingRight: 40,
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "1fr 420px",
            gap: 80,
            alignItems: "center",
          }}
        >
          {/* LEFT TEXT */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              style={{
                color: "#34d399",
                letterSpacing: 2,
                fontSize: 12,
                marginBottom: 12,
              }}
            >
              BUILT FOR SERIOUS ENGINEERS
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.9 }}
              style={{
                fontSize: 60,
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
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              style={{
                color: "#aaa",
                fontSize: 18,
                maxWidth: 520,
                marginBottom: 44,
              }}
            >
              A disciplined LMS inspired by real industry thinking —
              not shortcuts, not certificates.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              style={{ display: "flex", gap: 20 }}
            >
              <Link
                href="/course"
                style={{
                  background: "#fff",
                  color: "#000",
                  padding: "14px 28px",
                  borderRadius: 12,
                  fontWeight: 600,
                }}
              >
                Explore Courses
              </Link>

              <Link
                href="/signup"
                style={{
                  border: "1px solid #444",
                  padding: "14px 28px",
                  borderRadius: 12,
                  color: "#fff",
                }}
              >
                Start Learning
              </Link>
            </motion.div>
          </motion.div>

          {/* RIGHT IMAGE (CINEMATIC MOTION) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: [1, 1.03, 1] }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{
              width: 360,
              height: 460,
              borderRadius: 20,
              overflow: "hidden",
              border: "1px solid #222",
              backgroundColor: "#111",
            }}
          >
            <img
              src="/babua.jpg"
              alt="Instructor"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          </motion.div>
        </div>
      </div>
      <MentorTeaser />
    </main>
   



  );
}
