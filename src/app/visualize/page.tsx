import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MAX_QUESTION_LENGTH } from "@/config";

export const metadata: Metadata = {
  title: "Visualize",
};

const PHASES = [
  { n: 1, name: "Guess", hint: "Make a quick prediction first." },
  { n: 2, name: "Watch", hint: "A few short steps show what to notice." },
  { n: 3, name: "Play", hint: "Drag, slide and try your own function." },
] as const;

function readQuestion(raw: string | string[] | undefined) {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return (value ?? "").trim().slice(0, MAX_QUESTION_LENGTH);
}

/** The only part of the page that reads the URL; everything else is the static shell. */
async function QuestionTitle({ searchParams }: Pick<PageProps<"/visualize">, "searchParams">) {
  const question = readQuestion((await searchParams).q);

  if (!question) {
    return (
      <h1 className="font-display text-3xl tracking-tight sm:text-4xl">
        No question yet.{" "}
        <Link href="/" className="text-yellow underline-offset-4 hover:underline">
          Ask one
        </Link>
      </h1>
    );
  }

  return (
    <h1 className="font-display text-3xl tracking-tight break-words sm:text-4xl">{question}</h1>
  );
}

function TitleFallback() {
  return <div className="h-10 w-2/3 max-w-md animate-pulse rounded-lg bg-panel" />;
}

export default function VisualizePage({ searchParams }: PageProps<"/visualize">) {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 pb-6 pt-2 sm:px-6 lg:gap-6">
      <div className="flex flex-col gap-1">
        <Link
          href="/"
          className="-ml-1 inline-flex min-h-11 w-fit items-center px-1 text-sm text-muted hover:text-ink"
        >
          ← New question
        </Link>
        <Suspense fallback={<TitleFallback />}>
          <QuestionTitle searchParams={searchParams} />
        </Suspense>
      </div>

      <div className="flex flex-1 flex-col gap-4 lg:flex-row lg:gap-6">
        {/* Board (~70%) */}
        <section
          aria-label="Visualization"
          className="flex min-h-[320px] flex-1 items-center justify-center rounded-2xl border border-line bg-board p-6 sm:min-h-[460px] lg:basis-[70%]"
        >
          <p className="text-center text-muted">Scene engine coming in the next step.</p>
        </section>

        {/* Side panel (~30%) */}
        <aside
          aria-label="Steps"
          className="flex flex-col gap-3 rounded-2xl border border-line bg-panel p-4 lg:basis-[30%] lg:shrink-0"
        >
          <h2 className="font-display text-xl">How this works</h2>
          <ol className="flex flex-col gap-2">
            {PHASES.map((phase) => (
              <li key={phase.n} className="flex gap-3 rounded-xl border border-line p-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-line font-mono text-sm text-muted">
                  {phase.n}
                </span>
                <div>
                  <p className="font-semibold">{phase.name}</p>
                  <p className="text-sm text-muted">{phase.hint}</p>
                </div>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </main>
  );
}
