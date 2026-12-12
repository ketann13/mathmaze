import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LessonCards } from "@/components/LessonCards";
import { MAX_QUESTION_LENGTH } from "@/config";
import { Player } from "@/engine/player";
import { matchScene } from "@/scenes";

export const metadata: Metadata = {
  title: "Visualize",
};

function readQuestion(raw: string | string[] | undefined) {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return (value ?? "").trim().slice(0, MAX_QUESTION_LENGTH);
}

function NotYet({ question }: { question: string }) {
  return (
    <div className="flex flex-1 flex-col gap-5">
      <p className="text-sm text-muted break-words">You asked: “{question}”</p>
      <div className="card flex animate-fade-up flex-col gap-5 p-5 sm:p-8">
        <div className="flex items-start gap-4">
          <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-2xl bg-yellow/15 text-2xl">
            <svg viewBox="0 0 24 24" className="size-7 text-yellow" fill="none">
              <path
                d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl">
              We can&apos;t visualize that one yet.
            </h1>
            <p className="mt-1 max-w-prose text-muted">
              New topics are on the way. For now, try one of these:
            </p>
          </div>
        </div>
        <LessonCards compact />
        <Link href="/" className="btn btn-secondary w-fit">
          Ask something else
        </Link>
      </div>
    </div>
  );
}

/** Everything that depends on the URL. The rest of the page is the static shell. */
async function SceneForQuestion({ searchParams }: Pick<PageProps<"/visualize">, "searchParams">) {
  const question = readQuestion((await searchParams).q);

  if (!question) {
    return (
      <div className="flex flex-col gap-5">
        <h1 className="font-display text-3xl sm:text-4xl">
          No question yet.{" "}
          <Link href="/" className="text-brand underline-offset-4 hover:underline">
            Ask one
          </Link>
        </h1>
        <LessonCards />
      </div>
    );
  }

  const scene = matchScene(question);
  if (!scene) return <NotYet question={question} />;

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="write-text font-display text-4xl break-words sm:text-5xl">{scene.title}</h1>
        <p className="text-sm text-muted break-words">You asked: “{question}”</p>
      </div>
      <Player key={`${scene.id}:${question}`} scene={scene} />
    </>
  );
}

function SceneFallback() {
  return (
    <>
      <div className="h-10 w-2/3 max-w-md animate-pulse rounded-xl bg-line" />
      <div className="grid flex-1 gap-4 lg:grid-cols-[7fr_3fr] lg:gap-6">
        <div className="card h-[300px] animate-pulse sm:h-[420px] lg:h-auto lg:min-h-[540px]" />
        <div className="card h-48 animate-pulse" />
      </div>
    </>
  );
}

export default function VisualizePage({ searchParams }: PageProps<"/visualize">) {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 pb-8 pt-5 sm:px-6 lg:gap-5">
      <Suspense fallback={<SceneFallback />}>
        <SceneForQuestion searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
