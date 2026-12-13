import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-sm font-semibold tracking-[0.2em] text-foreground-secondary">
        VEYORA
      </p>
      <h1 className="text-3xl font-bold tracking-tight">Coming together</h1>
      {process.env.NODE_ENV !== "production" ? (
        <Link
          href="/preview"
          className="inline-flex h-11 items-center rounded-control border border-border bg-card px-4 text-sm font-semibold hover:bg-card-elevated"
        >
          Open design preview
        </Link>
      ) : null}
    </main>
  );
}