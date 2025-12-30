"use client";

export default function FeatureStrip() {
  return (
    <section
      style={{
        marginTop: 140,
        borderTop: "1px solid #1f1f1f",
        paddingTop: 80,
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 40,
        }}
      >
        {/* CARD 1 */}
        <FeatureCard
          title="Engineering Thinking"
          text="We teach reasoning, mental models and trade-offs — not just syntax or tricks."
        />

        {/* CARD 2 */}
        <FeatureCard
          title="Compulsory Reflection"
          text="Every lesson forces written reflection so concepts become internalized."
        />

        {/* CARD 3 */}
        <FeatureCard
          title="Interview + Real World"
          text="Built to clear interviews AND survive real production systems."
        />
      </div>
    </section>
  );
}

function FeatureCard({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 18,
        padding: 28,
        backdropFilter: "blur(6px)",
      }}
    >
      <h3
        style={{
          fontSize: 20,
          fontWeight: 600,
          marginBottom: 12,
        }}
      >
        {title}
      </h3>

      <p
        style={{
          color: "#b0b0b0",
          fontSize: 15,
          lineHeight: 1.6,
        }}
      >
        {text}
      </p>
    </div>
  );
}
