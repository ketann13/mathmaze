"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { EXAMPLE_QUESTIONS, MAX_QUESTION_LENGTH } from "@/config";

function visualizeHref(question: string) {
  return `/visualize?q=${encodeURIComponent(question.trim())}`;
}

export function SearchForm() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function submit(question: string) {
    if (!question.trim()) return;
    router.push(visualizeHref(question));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit(query);
  }

  return (
    <div className="flex flex-col gap-5">
      {/* action/method keep the form working before JS loads. */}
      <form
        action="/visualize"
        method="get"
        role="search"
        onSubmit={onSubmit}
        className="flex flex-col gap-2 rounded-2xl border border-line bg-panel/90 p-2 shadow-2xl shadow-black/40 backdrop-blur-sm transition-colors focus-within:border-yellow/60 sm:flex-row"
      >
        <label htmlFor="q" className="sr-only">
          Math concept
        </label>
        <input
          id="q"
          name="q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={MAX_QUESTION_LENGTH}
          required
          autoComplete="off"
          enterKeyHint="go"
          placeholder="e.g. what is a derivative"
          className="min-h-12 min-w-0 flex-1 bg-transparent px-3 text-lg text-ink placeholder:text-muted/70 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="submit"
          className="min-h-12 rounded-xl bg-yellow px-6 text-base font-semibold text-bg transition hover:brightness-105 active:translate-y-px"
        >
          Visualize
        </button>
      </form>

      <ul className="flex flex-wrap justify-center gap-2" aria-label="Try an example">
        {EXAMPLE_QUESTIONS.map((example) => (
          <li key={example}>
            <button
              type="button"
              onClick={() => {
                setQuery(example);
                submit(example);
              }}
              className="min-h-11 rounded-full border border-line bg-panel/70 px-4 text-sm text-muted transition-colors hover:border-muted hover:text-ink"
            >
              {example}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
