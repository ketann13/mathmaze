import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LessonCards } from "@/components/LessonCards";
import { MAX_QUESTION_LENGTH } from "@/config";
import { SceneView } from "@/components/SceneView";
import { lookupScene } from "@/lib/answer";
import { GeneratedScene } from "./GeneratedScene";

export const metadata: Metadata = {
  title: "Visualize",
};

function readQuestion(raw: string | string[] | undefined) {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return (value ?? "").trim().slice(0, MAX_QUESTION_LENGTH);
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

  // Cached (or a handmade lesson's own question): render straight away, no request.
  const instant = await lookupScene(question);
  if (instant?.scene) return <SceneView scene={instant.scene} question={question} note={instant.note} />;

  return <GeneratedScene key={question} question={question} />;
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
