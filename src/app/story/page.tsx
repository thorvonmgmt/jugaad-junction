import Link from 'next/link';
import { ROUND_HEADLINES, SECRET_OBJECTIVES } from '@/engine/story';
import { Newspaper, Target } from 'lucide-react';
import OrnamentalDivider from '@/components/OrnamentalDivider';

export default function StoryPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-10">
      <header className="ledger-card rounded-2xl p-6 sm:p-8 space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d9381e]">
          The World of Jugaad Junction
        </p>
        <h1 className="font-display text-4xl text-[#4a0e17] sm:text-5xl">
          Connect Bharat. Build Your Empire.
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-[#523235]">
          From Surat’s silk looms and Kochi’s spice docks to Bengaluru’s tech studios and
          Darjeeling’s misty tea gardens—<strong>Jugaad Junction</strong> celebrates India’s
          living commercial network through short, lively headlines and hidden strategic goals.
        </p>
      </header>

      <OrnamentalDivider label="Contemporary Round Headlines" />

      <section className="grid gap-4 md:grid-cols-2">
        {ROUND_HEADLINES.map((hl) => (
          <div key={hl.id} className="ledger-card rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#d9381e]">
                <Newspaper className="h-3.5 w-3.5" />
                <span>{hl.tag}</span>
              </span>
            </div>
            <h2 className="font-display text-xl text-[#4a0e17]">{hl.headline}</h2>
            <p className="text-sm text-[#523235]">{hl.description}</p>
            <p className="rounded-lg border border-[#1a0b0c] bg-[#f2b705]/35 px-3 py-1.5 text-xs font-bold text-[#1a0b0c]">
              Effect: {hl.effectText}
            </p>
          </div>
        ))}
      </section>

      <OrnamentalDivider label="Secret Objectives" />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SECRET_OBJECTIVES.map((obj) => (
          <div key={obj.id} className="ledger-card rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#0e7c5b]">
              <Target className="h-4 w-4 shrink-0" />
              <h3 className="font-display text-lg text-[#4a0e17]">{obj.title}</h3>
            </div>
            <p className="text-xs text-[#523235]">{obj.description}</p>
            <p className="text-xs font-bold text-[#d9381e]">
              Reward: +₹{obj.rewardCash} & +{obj.rewardInfluence}★ Influence
            </p>
          </div>
        ))}
      </section>

      <div className="text-center pt-2">
        <Link
          href="/play"
          className="maximalist-btn-red inline-flex items-center justify-center rounded-xl px-7 py-3 text-sm font-bold uppercase tracking-wider"
        >
          Play Jugaad Junction →
        </Link>
      </div>
    </div>
  );
}
