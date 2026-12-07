"use client";

export function ResumePrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-full bg-accent px-5 py-2.5 font-mono text-[10px] tracking-[0.18em] text-void uppercase transition hover:bg-star"
    >
      Print / Save as PDF
    </button>
  );
}
