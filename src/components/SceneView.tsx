import type { Scene } from "@/engine/spec";
import { Player } from "@/engine/player";

/** A scene with its title, the question asked, and an optional note (fallbacks say why). */
export function SceneView({ scene, question, note }: { scene: Scene; question: string; note?: string }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="write-text font-display text-4xl break-words sm:text-5xl">{scene.title}</h1>
        <p className="text-sm text-muted break-words">You asked: “{question}”</p>
        {note && (
          <p role="note" className="mt-1 w-fit border-l-2 border-yellow pl-3 text-sm text-ink">
            {note}
          </p>
        )}
      </div>
      <Player key={`${scene.id}:${question}`} scene={scene} />
    </>
  );
}
