import Link from "next/link";
import { LessonCards } from "@/components/LessonCards";

/** "We can't visualize that one yet", with the handmade lessons to try instead. */
export function NotYet({ question }: { question: string }) {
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
