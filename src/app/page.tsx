import { HeroGraph } from "@/components/HeroGraph";
import { LessonCards } from "@/components/LessonCards";
import { SearchForm } from "@/components/SearchForm";
import { APP_TAGLINE } from "@/config";

export default function Home() {
  return (
    <main className="relative flex flex-1 flex-col items-center overflow-hidden px-4 pb-20 pt-12 sm:px-6 sm:pt-20">
      <HeroGraph />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        <h1 className="write-text font-display text-6xl leading-[1.05] text-ink sm:text-8xl">
          See math <span className="text-blue">move.</span>
        </h1>
        <p
          className="mt-5 max-w-md animate-fade-up font-display text-xl text-muted sm:text-2xl"
          style={{ animationDelay: "350ms" }}
        >
          {APP_TAGLINE}
        </p>

        <div className="mt-9 w-full animate-fade-up sm:mt-11" style={{ animationDelay: "550ms" }}>
          <SearchForm />
        </div>
      </div>

      <section className="relative z-10 mt-16 w-full max-w-6xl sm:mt-24" aria-labelledby="lessons-title">
        <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-line pb-3">
          <h2 id="lessons-title" className="font-display text-3xl text-ink">
            Lessons
          </h2>
          <p className="text-sm text-muted">Guess, watch, then play. About two minutes each.</p>
        </div>
        <LessonCards />
      </section>
    </main>
  );
}
