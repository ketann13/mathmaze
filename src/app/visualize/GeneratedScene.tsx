"use client";

import { useEffect, useState } from "react";
import { GeneratingBoard } from "@/components/GeneratingBoard";
import { NotYet } from "@/components/NotYet";
import { SceneView } from "@/components/SceneView";
import type { SceneAnswer } from "@/lib/answer";

/**
 * One request per question, shared: React's dev double-mount (and a quick re-render)
 * reuse it instead of paying for a second generation.
 */
const inflight = new Map<string, Promise<SceneAnswer>>();

function fetchScene(question: string): Promise<SceneAnswer> {
  let p = inflight.get(question);
  if (!p) {
    p = fetch("/api/scene", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    }).then(async (res) => {
      if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error ?? `HTTP ${res.status}`);
      return (await res.json()) as SceneAnswer;
    });
    p.finally(() => setTimeout(() => inflight.delete(question), 5_000)).catch(() => {});
    inflight.set(question, p);
  }
  return p;
}

type State = { question: string } & ({ kind: "loading" } | { kind: "done"; answer: SceneAnswer } | { kind: "failed" });

/** Not in the cache: ask the server to build it, showing the board drawing meanwhile. */
export function GeneratedScene({ question }: { question: string }) {
  const [state, setState] = useState<State>({ question, kind: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    fetchScene(question).then(
      (answer) => live && setState({ question, kind: "done", answer }),
      () => live && setState({ question, kind: "failed" }),
    );
    return () => {
      live = false;
    };
  }, [question, attempt]);

  if (state.question !== question || state.kind === "loading") return <GeneratingBoard question={question} />;

  if (state.kind === "failed") {
    return (
      <div className="card flex flex-col items-start gap-4 p-5 sm:p-8">
        <h1 className="font-display text-2xl sm:text-3xl">That didn&apos;t load.</h1>
        <p className="text-muted">Check your connection and try again.</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setState({ question, kind: "loading" });
            setAttempt((a) => a + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  }

  const { scene, note } = state.answer;
  if (!scene) return <NotYet question={question} />;
  return <SceneView scene={scene} question={question} note={note} />;
}
