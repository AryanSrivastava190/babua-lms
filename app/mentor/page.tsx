"use client";

export default function MentorPage() {
  return (
    <main
      style={{
        background: "#000",
        color: "#fff",
        paddingTop: 120,
        paddingBottom: 120,
      }}
    >
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 32px" }}>

        {/* INTRO */}
        <section style={{ marginBottom: 120 }}>
          <p style={{ color: "#34d399", letterSpacing: 2, fontSize: 12 }}>
            MEET YOUR MENTOR
          </p>

          <h1
            style={{
              fontSize: 56,
              fontWeight: 900,
              marginTop: 16,
              lineHeight: 1.1,
            }}
          >
            Engineering <br />
            <span style={{ color: "#34d399" }}>Beyond Code</span>
          </h1>

          <p
            style={{
              marginTop: 32,
              maxWidth: 700,
              fontSize: 18,
              color: "#aaa",
            }}
          >
            This is not a motivational story.  
            This is a journey of mastery — systems, decisions, and thinking like an engineer.
          </p>
        </section>

        {/* STORY BLOCK 1 */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 60,
            alignItems: "center",
            marginBottom: 140,
          }}
        >
          <img
            src="/mentor-1.jpg"
            style={{
              width: "100%",
              borderRadius: 18,
              objectFit: "cover",
            }}
            alt="Mentor sitting"
          />

          <div>
            <h2 style={{ fontSize: 36, fontWeight: 800 }}>
              From Curiosity to Craft
            </h2>

            <p style={{ marginTop: 20, color: "#aaa", fontSize: 17 }}>
              A proud graduate of <strong>NIT Karnataka</strong>, Anuj’s journey
              wasn’t about shortcuts.
              <br /><br />
              Early in his career, he understood a simple truth:
            </p>

            <blockquote
              style={{
                marginTop: 24,
                paddingLeft: 16,
                borderLeft: "3px solid #34d399",
                fontStyle: "italic",
                color: "#fff",
              }}
            >
              “Real engineers don’t just write code — they build decisions.”
            </blockquote>
          </div>
        </section>

        {/* STORY BLOCK 2 */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 60,
            alignItems: "center",
            marginBottom: 140,
          }}
        >
          <div>
            <h2 style={{ fontSize: 36, fontWeight: 800 }}>
              Inside the Industry
            </h2>

            <p style={{ marginTop: 20, color: "#aaa", fontSize: 17 }}>
              With leadership roles at <strong>Adobe</strong>, <strong>Intuit</strong>,
              and experience as a former <strong>CTO</strong>,
              Anuj has seen both sides of the table.
              <br /><br />
              He has:
            </p>

            <ul style={{ marginTop: 20, color: "#bbb", lineHeight: 1.8 }}>
              <li>• Built & scaled real engineering teams</li>
              <li>• Interviewed hundreds of engineers</li>
              <li>• Rejected strong resumes — and hired exceptional minds</li>
            </ul>
          </div>

          <img
            src="/mentor-2.jpg"
            style={{
              width: "100%",
              borderRadius: 18,
              objectFit: "cover",
            }}
            alt="Mentor portrait"
          />
        </section>

        {/* PHILOSOPHY */}
        <section style={{ maxWidth: 900, margin: "0 auto 140px" }}>
          <h2
            style={{
              fontSize: 40,
              fontWeight: 900,
              textAlign: "center",
            }}
          >
            The CTO Bhaiya Philosophy
          </h2>

          <p
            style={{
              marginTop: 24,
              textAlign: "center",
              fontSize: 18,
              color: "#aaa",
            }}
          >
            Great engineers are not defined by frameworks.
            <br />
            They are defined by clarity, discipline, and reasoning.
          </p>

          <div
            style={{
              marginTop: 40,
              padding: 32,
              borderRadius: 20,
              border: "1px solid #222",
              background: "#0b0b0b",
              textAlign: "center",
              fontSize: 18,
            }}
          >
            “If you master thinking, tools become trivial.”
          </div>
        </section>

        {/* CTA */}
        <section style={{ textAlign: "center" }}>
          <p style={{ color: "#34d399", letterSpacing: 2 }}>
            READY TO LEARN DIFFERENTLY?
          </p>

          <a
            href="/course"
            style={{
              display: "inline-block",
              marginTop: 24,
              padding: "14px 28px",
              background: "#fff",
              color: "#000",
              borderRadius: 10,
              fontWeight: 700,
              fontSize: 16,
            }}
          >
            Enter the LMS →
          </a>
        </section>
      </div>
    </main>
  );
}
