import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      <nav className="flex justify-between items-center px-8 py-6">
        <span className="font-display text-2xl text-sage-dark">Harvest</span>
        <div className="flex gap-4">
          <Link
            href="/login"
            className="px-4 py-2 text-ink hover:text-sage-dark transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="px-4 py-2 bg-sage text-white rounded-plate hover:bg-sage-dark transition-colors"
          >
            Get started
          </Link>
        </div>
      </nav>

      <section className="flex-1 flex flex-col md:flex-row items-center justify-center gap-16 px-8 py-16 max-w-6xl mx-auto">
        <div className="max-w-md">
          <p className="font-mono text-sm uppercase tracking-widest text-mango-dark mb-4">
            Eat with intention
          </p>
          <h1 className="font-display text-5xl md:text-6xl leading-tight text-ink mb-6">
            Plan your plate, know your numbers.
          </h1>
          <p className="text-lg text-ink/70 mb-8">
            Harvest is a simple meal planner and calorie tracker. Log what
            you eat, watch your daily goal fill in, and build meals you can
            reuse.
          </p>
          <Link
            href="/signup"
            className="inline-block px-6 py-3 bg-mango text-white rounded-plate font-medium hover:bg-mango-dark transition-colors"
          >
            Start tracking — it's free
          </Link>
        </div>

        {/* Signature element: a plate-shaped progress ring, the same
            visualization used on the real dashboard, showing here as a
            static preview of what the product does. */}
        <div className="relative w-64 h-64 shrink-0">
          <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
            <circle
              cx="100"
              cy="100"
              r="85"
              fill="none"
              stroke="#E7EEE5"
              strokeWidth="14"
            />
            <circle
              cx="100"
              cy="100"
              r="85"
              fill="none"
              stroke="#4A7856"
              strokeWidth="14"
              strokeDasharray={2 * Math.PI * 85}
              strokeDashoffset={2 * Math.PI * 85 * (1 - 0.62)}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-3xl text-ink">1,240</span>
            <span className="text-sm text-ink/60">of 2,000 kcal</span>
          </div>
        </div>
      </section>
    </main>
  );
}
