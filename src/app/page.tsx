import { HeroGraph } from "@/components/HeroGraph";
import { SearchForm } from "@/components/SearchForm";
import { APP_TAGLINE } from "@/config";

export default function Home() {
  return (
    <main className="relative flex flex-1 flex-col items-center overflow-hidden px-4 pb-16 pt-10 sm:px-6 sm:pt-20">
      <HeroGraph />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        <h1 className="font-display text-5xl leading-[1.05] tracking-tight sm:text-7xl">
          See math move.
        </h1>
        <p className="mt-4 max-w-md text-base text-muted sm:text-lg">{APP_TAGLINE}</p>

        <div className="mt-8 w-full sm:mt-10">
          <SearchForm />
        </div>
      </div>
    </main>
  );
}
