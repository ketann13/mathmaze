import { APP_NAME } from "@/config";

/** App mark: a sine stroke in Manim blue with a yellow dot riding it, then the name in Computer Modern. */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg aria-hidden viewBox="0 0 32 24" className="h-6 w-8" fill="none">
        <path d="M2 12c3.5-9 7-9 10.5 0s7 9 10.5 0 5-6 7-4" stroke="#58c4dd" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="12.5" cy="12" r="2.8" fill="#f7d96f" />
      </svg>
      <span className="font-display text-2xl text-ink">{APP_NAME}</span>
    </span>
  );
}
