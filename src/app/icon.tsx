import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/**
 * The favicon: the same diamond mark the site header uses, drawn as a
 * rotated square rather than the ◆ glyph, because the image renderer would
 * have to fetch a font that covers that codepoint at build time.
 */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#07060a",
        }}
      >
        <div
          style={{
            display: "flex",
            width: 30,
            height: 30,
            background: "#e0a74e",
            borderRadius: 5,
            transform: "rotate(45deg)",
          }}
        />
      </div>
    ),
    size,
  );
}
