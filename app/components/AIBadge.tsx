export default function AIBadge({
    label = "AI Evaluated",
  }: {
    label?: string;
  }) {
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "6px 12px",
          borderRadius: 999,
          fontSize: 12,
          fontWeight: 700,
          background:
            "linear-gradient(135deg, #34d399, #22d3ee)",
          color: "#000",
          letterSpacing: 1,
        }}
      >
        🤖 {label}
      </span>
    );
  }
  