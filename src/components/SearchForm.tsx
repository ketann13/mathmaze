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
        className="flex flex-col gap-2 rounded-xl border border-[#3a3a3e] bg-black/80 p-2 backdrop-blur-sm transition-colors focus-within:border-blue sm:flex-row"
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
          className="min-h-12 min-w-0 flex-1 bg-transparent px-3 font-display text-xl text-ink placeholder:text-muted/60 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        <button type="submit" className="btn btn-primary min-h-12 px-7">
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
              className="min-h-11 rounded-full border border-[#3a3a3e] bg-black/60 px-4 font-display text-base text-muted transition-colors hover:border-yellow hover:text-yellow"
            >
              {example}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
