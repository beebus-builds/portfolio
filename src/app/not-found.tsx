import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="font-mono text-xs tracking-[0.25em] text-accent uppercase">
        404
      </p>
      <h1 className="text-3xl font-medium tracking-tight">Lost in open space.</h1>
      <Link
        href="/"
        className="font-mono text-sm text-muted underline underline-offset-4 transition-colors hover:text-star"
      >
        Return to the ship
      </Link>
    </main>
  );
}
