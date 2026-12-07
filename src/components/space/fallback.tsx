/**
 * The non-WebGL sky. Devices that cannot create a WebGL2 context still get a
 * full-bleed space backdrop instead of a black page; the text above it is the
 * same content, so nothing is lost except the moving ship.
 *
 * Everything here is gradients and shadows, so it costs one paint.
 */
export function SpaceFallback() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-void"
      data-space-stage
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(70% 55% at 72% 18%, rgba(35, 55, 130, 0.5) 0%, rgba(4, 5, 14, 0) 65%)," +
            "radial-gradient(60% 50% at 12% 88%, rgba(74, 30, 96, 0.45) 0%, rgba(4, 5, 14, 0) 60%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-80"
        style={{
          backgroundImage:
            "radial-gradient(1.2px 1.2px at 8% 14%, #e9ecff 50%, transparent 51%)," +
            "radial-gradient(1px 1px at 22% 62%, #c7d4ff 50%, transparent 51%)," +
            "radial-gradient(1.4px 1.4px at 37% 28%, #ffffff 50%, transparent 51%)," +
            "radial-gradient(1px 1px at 48% 79%, #b9c6f0 50%, transparent 51%)," +
            "radial-gradient(1.1px 1.1px at 61% 12%, #e9ecff 50%, transparent 51%)," +
            "radial-gradient(1.3px 1.3px at 69% 45%, #ffffff 50%, transparent 51%)," +
            "radial-gradient(1px 1px at 78% 82%, #cfd9ff 50%, transparent 51%)," +
            "radial-gradient(1.5px 1.5px at 88% 34%, #e9ecff 50%, transparent 51%)," +
            "radial-gradient(1px 1px at 94% 68%, #c7d4ff 50%, transparent 51%)," +
            "radial-gradient(1px 1px at 15% 34%, #aeb9e6 50%, transparent 51%)," +
            "radial-gradient(1.2px 1.2px at 55% 55%, #ffffff 50%, transparent 51%)," +
            "radial-gradient(1px 1px at 31% 91%, #cfd9ff 50%, transparent 51%)",
        }}
      />
      {/* A single warm world, so the frame still has a subject. */}
      <div
        className="absolute right-[8%] top-[16%] h-[26rem] w-[26rem] rounded-full opacity-90 blur-[1px]"
        style={{
          background:
            "radial-gradient(circle at 34% 30%, #f3d9a4 0%, #c9a066 42%, #6b4a2a 72%, #1a120a 100%)",
          boxShadow: "0 0 120px 10px rgba(243, 217, 164, 0.18)",
        }}
      />
    </div>
  );
}
