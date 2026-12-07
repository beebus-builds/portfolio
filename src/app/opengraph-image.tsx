import { ImageResponse } from "next/og";
import { profile } from "@/lib/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${profile.name} — ${profile.role} based in ${profile.location}`;

/**
 * The social preview card. The real page is a WebGL scene that cannot be
 * screenshotted at build time, so this is a typographic stand-in carrying the
 * facts a link preview should state: who, what, where, and availability.
 *
 * Two constraints from the image renderer shape the markup: every element
 * with more than one child needs an explicit `display`, and text is limited
 * to characters the bundled font covers — so no decorative glyphs.
 */
export default function OpengraphImage() {
  const stack = ["Next.js", "TypeScript", "React", "WordPress"];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background:
            "radial-gradient(900px 500px at 78% 18%, #1d2a5e 0%, transparent 62%), radial-gradient(700px 500px at 10% 95%, #2a1540 0%, transparent 60%), #04050e",
          color: "#e9ecff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              display: "flex",
              width: 20,
              height: 20,
              background: "#6ee7ff",
              borderRadius: 3,
              transform: "rotate(45deg)",
            }}
          />
          <div
            style={{
              fontSize: 22,
              letterSpacing: 6,
              textTransform: "uppercase",
              color: "#8a93bd",
            }}
          >
            {profile.status}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 108, fontWeight: 700, letterSpacing: -3 }}>
            {profile.name}
          </div>
          <div style={{ marginTop: 18, fontSize: 40, color: "#8a93bd" }}>
            {`${profile.role} / ${profile.location}`}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 20,
            fontSize: 24,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: "#6ee7ff",
          }}
        >
          {stack.map((item) => (
            <div key={item} style={{ display: "flex" }}>
              {item}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
