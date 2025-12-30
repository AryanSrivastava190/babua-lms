"use client";

import { motion } from "framer-motion";

export default function MentorTeaser() {
  return (
    <section
      style={{
        marginTop: 140,
        padding: "120px 40px",
        background: "linear-gradient(180deg, #000 0%, #050505 100%)",
        borderTop: "1px solid #111",
      }}
    >
      <div
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "1fr 380px",
          gap: 80,
          alignItems: "center",
        }}
      >
        {/* LEFT TEXT */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <p
            style={{
              color: "#34d399",
              letterSpacing: 2,
              fontSize: 12,
              marginBottom: 16,
            }}
          >
            AI-POWERED MENTOR
          </p>

          <h2
            style={{
              fontSize: 42,
              fontWeight: 800,
              lineHeight: 1.1,
              marginBottom: 24,
            }}
          >
            Ask doubts.
            <br />
            <span style={{ color: "#34d399" }}>
              Get guided like a real engineer.
            </span>
          </h2>

          <p
            style={{
              color: "#aaa",
              fontSize: 18,
              maxWidth: 520,
              marginBottom: 32,
            }}
          >
            Babua LMS includes an AI mentor inspired by the instructor’s
            teaching style — guiding your thinking instead of giving
            direct answers.
          </p>

          <ul style={{ color: "#bbb", fontSize: 16, lineHeight: 1.8 }}>
            <li>• Voice-based doubt solving (planned)</li>
            <li>• Reasoning-first explanations</li>
            <li>• Pattern & mindset hints</li>
          </ul>
        </motion.div>

        {/* RIGHT “VOICE ORB” */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          style={{
            position: "relative",
            width: 280,
            height: 280,
            margin: "0 auto",
          }}
        >
          {/* Pulse Rings */}
          <motion.div
            animate={{ scale: [1, 1.25, 1], opacity: [0.25, 0.05, 0.25] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: "1px solid #34d399",
            }}
          />

          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.15, 0.4] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            style={{
              position: "absolute",
              inset: 20,
              borderRadius: "50%",
              border: "1px solid #34d399",
            }}
          />

          {/* Core */}
          <div
            style={{
              position: "absolute",
              inset: 60,
              borderRadius: "50%",
              background: "#34d399",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#000",
              fontWeight: 700,
            }}
          >
            AI
          </div>
        </motion.div>
      </div>
    </section>
  );
}
