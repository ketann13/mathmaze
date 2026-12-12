import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MAX_QUESTION_LENGTH } from "@/config";
import { Player } from "@/engine/player";
import { HANDMADE_SCENES, matchScene } from "@/scenes";

export const metadata: Metadata = {
  title: "Visualize",
};

function readQuestion(raw: string | string[] | undefined) {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return (value ?? "").trim().slice(0, MAX_QUESTION_LENGTH);
}

function visualizeHref(q: string) {
  return `/visualize?q=${encodeURIComponent(q)}`;
}

function SceneChips() {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Scenes you can try">
      {HANDMADE_SCENES.map((s) => (
        <li key={s.example}>
          <Link
            href={visualizeHref(s.example)}
            className="inline-flex min-h-11 items-center rounded-full border border-line bg-panel px-4 text-sm text-muted transition-colors hover:border-muted hover:text-ink"
          >
            {s.example}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function NotYet({ question }: { question: string }) {
  return (
    <div className="flex flex-1 flex-col gap-4">
      <h1 className="font-display text-3xl tracking-tight break-words sm:text-4xl">{question}</h1>
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-panel p-5 sm:p-8">
        <h2 className="font-display text-2xl">We can&apos;t visualize that one yet.</h2>
        <p className="max-w-prose text-muted">
          We&apos;re adding new topics all the time. For now, here&apos;s what you can play with:
        </p>
        <SceneChips />
        <Link
          href="/"
          className="inline-flex min-h-11 w-fit items-center text-sm text-yellow underline-offset-4 hover:underline"
        >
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
      <div className="flex flex-col gap-4">
        <h1 className="font-display text-3xl tracking-tight sm:text-4xl">
          No question yet.{" "}
          <Link href="/" className="text-yellow underline-offset-4 hover:underline">
            Ask one
          </Link>
        </h1>
        <SceneChips />
      </div>
    );
  }

  const scene = matchScene(question);
  if (!scene) return <NotYet question={question} />;

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl tracking-tight break-words sm:text-4xl">{scene.title}</h1>
        <p className="text-sm text-muted break-words">You asked: “{question}”</p>
      </div>
      <Player key={`${scene.id}:${question}`} scene={scene} />
    </>
  );
}

function SceneFallback() {
  return (
    <>
      <div className="h-10 w-2/3 max-w-md animate-pulse rounded-lg bg-panel" />
      <div className="grid flex-1 gap-4 lg:grid-cols-[7fr_3fr] lg:gap-6">
        <div className="h-[300px] rounded-2xl border border-line bg-board sm:h-[420px] lg:h-auto lg:min-h-[540px]" />
        <div className="h-48 animate-pulse rounded-2xl bg-panel" />
      </div>
    </>
  );
}

export default function VisualizePage({ searchParams }: PageProps<"/visualize">) {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 pb-6 pt-2 sm:px-6 lg:gap-5">
      <Link
        href="/"
        className="-ml-1 -mb-3 inline-flex min-h-11 w-fit items-center px-1 text-sm text-muted hover:text-ink"
      >
        ← New question
      </Link>
      <Suspense fallback={<SceneFallback />}>
        <SceneForQuestion searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
