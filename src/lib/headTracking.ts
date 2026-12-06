/**
 * Webcam head tracking for the "real window" effect: as the visitor moves
 * their head, the camera moves with them, so the screen behaves like a pane
 * of glass into the room. Detection runs entirely on the device (MediaPipe's
 * face detector in WebAssembly); no frame ever leaves the browser.
 */

/** Must match the installed @mediapipe/tasks-vision: the wasm comes from the CDN. */
export const MEDIAPIPE_VERSION = "1.3.0";
const WASM_BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`;
const MODEL_PATH = "/models/blaze_face_short_range.tflite";

/**
 * Where the visitor's head is: x and y in -1..1 (right and up from the
 * centre of the webcam's view, as the visitor sees it), z how much closer
 * than when tracking started (0 = same, 0.5 = noticeably leaning in).
 */
export type HeadPose = { x: number; y: number; z: number };
export type FaceBox = { originX: number; originY: number; width: number; height: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function poseFromBox(box: FaceBox, videoWidth: number, videoHeight: number, baselineWidth: number): HeadPose {
  const cx = (box.originX + box.width / 2) / videoWidth;
  const cy = (box.originY + box.height / 2) / videoHeight;
  const size = box.width / videoWidth;
  // A front camera isn't mirrored: moving right puts the face on the image's left.
  return {
    x: clamp((0.5 - cx) * 2, -1, 1),
    y: clamp((0.5 - cy) * 2, -1, 1),
    z: baselineWidth > 0 ? clamp(size / baselineWidth - 1, -0.6, 0.8) : 0,
  };
}

export type HeadTrackingReason = "unsupported" | "denied" | "failed";

export class HeadTrackingError extends Error {
  constructor(readonly reason: HeadTrackingReason) {
    super(`Head tracking ${reason}`);
    this.name = "HeadTrackingError";
  }
}

type Detector = {
  detectForVideo: (video: HTMLVideoElement, timestamp: number) => { detections: { boundingBox?: FaceBox }[] };
  close: () => void;
};

/**
 * Start the webcam and report a pose per processed frame (null when no face
 * is in view). Resolves to a stop function; rejects with a HeadTrackingError.
 */
export async function startHeadTracking(onPose: (pose: HeadPose | null) => void): Promise<() => void> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) throw new HeadTrackingError("unsupported");

  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 320 }, height: { ideal: 240 } }, audio: false });
  } catch (error) {
    const name = error instanceof DOMException ? error.name : "";
    throw new HeadTrackingError(name === "NotAllowedError" || name === "SecurityError" ? "denied" : "unsupported");
  }
  const stopStream = () => stream.getTracks().forEach((track) => track.stop());

  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.srcObject = stream;

  let detector: Detector;
  try {
    await video.play();
    const vision = await import("@mediapipe/tasks-vision");
    const files = await vision.FilesetResolver.forVisionTasks(WASM_BASE);
    const create = (delegate: "GPU" | "CPU") =>
      vision.FaceDetector.createFromOptions(files, {
        baseOptions: { modelAssetPath: MODEL_PATH, delegate },
        runningMode: "VIDEO",
        minDetectionConfidence: 0.5,
      });
    detector = (await create("GPU").catch(() => create("CPU"))) as unknown as Detector;
  } catch {
    stopStream();
    throw new HeadTrackingError("failed");
  }

  let frame = 0;
  let lastVideoTime = -1;
  let lastRun = 0;
  let baseline = 0;
  let samples = 0;
  let stopped = false;

  const loop = (now: number) => {
    if (stopped) return;
    frame = requestAnimationFrame(loop);
    // ~30 detections a second is plenty, and keeps the GPU for the room.
    if (now - lastRun < 33 || video.readyState < 2 || video.currentTime === lastVideoTime) return;
    lastRun = now;
    lastVideoTime = video.currentTime;
    let result: ReturnType<Detector["detectForVideo"]>;
    try {
      result = detector.detectForVideo(video, now);
    } catch {
      return;
    }
    const faces = result.detections.map((d) => d.boundingBox).filter((b): b is FaceBox => !!b);
    if (faces.length === 0) {
      onPose(null);
      return;
    }
    const face = faces.reduce((a, b) => (b.width > a.width ? b : a));
    const width = face.width / (video.videoWidth || 1);
    // The first second sets the "normal" distance; leaning in is relative to it.
    if (samples < 30) {
      baseline = (baseline * samples + width) / (samples + 1);
      samples += 1;
    }
    onPose(poseFromBox(face, video.videoWidth || 1, video.videoHeight || 1, baseline));
  };
  frame = requestAnimationFrame(loop);

  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    try {
      detector.close();
    } catch {
      /* already closed */
    }
    stopStream();
    video.srcObject = null;
    onPose(null);
  };
}
