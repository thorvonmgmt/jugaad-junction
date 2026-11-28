import Link from 'next/link';
import { ArrowRight, BookOpen, Compass, Layers, ShieldCheck, Sparkles, Train } from 'lucide-react';
import { DISTRICT_META } from '@/engine/board';
import { CHARACTER_LIST } from '@/engine/characters';
import LivingLedgerLogo from '@/components/LivingLedgerLogo';
import CharacterIllustration from '@/components/CharacterIllustration';
import OrnamentalDivider from '@/components/OrnamentalDivider';

export default function HomePage() {
  const regions = Object.entries(DISTRICT_META).filter(([id]) => id !== 'central');

  return (
    <div className="pb-16">
      {/* Maximalist Storybook Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-12 sm:px-6 md:pt-14">
        <div className="ledger-card rounded-3xl p-6 sm:p-10 md:p-12 relative overflow-hidden">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#1a0b0c] bg-[#f2b705] px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#1a0b0c]">
                <Sparkles className="h-3.5 w-3.5 text-[#d9381e]" />
                <span>2–4 Players · 15–20 Min · Mobile & Desktop</span>
              </div>

              <div className="py-1">
                <LivingLedgerLogo size="lg" />
              </div>

              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl text-[#4a0e17] leading-[1.12]">
                Connect Bharat.{' '}
                <span className="text-[#d9381e]">Build Your Empire.</span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#523235]">
                Every city has a story. Every connection has a value. Travel across Bharat’s
                commercial network—acquire textile workshops, spice ports, railways, and heritage
                markets, connect trade routes, and complete your Secret Objective in 10 rounds.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/play"
                  className="maximalist-btn-red inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold uppercase tracking-wider"
                >
                  <span>Play Now</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/how-to-play"
                  className="maximalist-btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold uppercase tracking-wider"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>How to Play</span>
                </Link>
                <Link
                  href="/physical-edition"
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-[#1a0b0c] bg-[#fff] px-4 py-3 text-sm font-bold text-[#1a0b0c] hover:bg-[#f4e3c1]"
                >
                  <span>Physical Edition →</span>
                </Link>
              </div>
            </div>

            {/* Illustrated Indian Network Map + Character Quartet */}
            <div className="lg:col-span-5 space-y-4">
              <div className="peacock-textile-bg rounded-2xl border-2 border-[#1a0b0c] p-5 shadow-[6px_6px_0_#1a0b0c]">
                <p className="text-center text-[11px] font-bold uppercase tracking-[0.2em] text-[#f2b705] mb-3">
                  Bharat Commercial Network
                </p>
                {/* Illustrated Route Map SVG */}
                <svg viewBox="0 0 280 150" className="w-full mb-3" aria-label="Illustrated Bharat Route Map">
                  <path d="M55 45 L145 30 L225 55 L195 115 L95 120 Z" fill="none" stroke="#F2B705" strokeWidth="3" strokeDasharray="6 4" />
                  <line x1="55" y1="45" x2="195" y2="115" stroke="#D9381E" strokeWidth="2.5" />
                  <circle cx="55" cy="45" r="9" fill="#D9381E" stroke="#1A0B0C" strokeWidth="2.5" />
                  <text x="55" y="66" textAnchor="middle" fill="#FBF2DF" fontSize="9" fontWeight="bold">Surat</text>
                  <circle cx="145" cy="30" r="9" fill="#D96B27" stroke="#1A0B0C" strokeWidth="2.5" />
                  <text x="145" y="16" textAnchor="middle" fill="#FBF2DF" fontSize="9" fontWeight="bold">Delhi Rail</text>
                  <circle cx="225" cy="55" r="9" fill="#0E6BA8" stroke="#1A0B0C" strokeWidth="2.5" />
                  <text x="225" y="75" textAnchor="middle" fill="#FBF2DF" fontSize="9" fontWeight="bold">Kolkata</text>
                  <circle cx="195" cy="115" r="9" fill="#0E7C5B" stroke="#1A0B0C" strokeWidth="2.5" />
                  <text x="195" y="136" textAnchor="middle" fill="#FBF2DF" fontSize="9" fontWeight="bold">Chennai Port</text>
                  <circle cx="95" cy="120" r="9" fill="#F2B705" stroke="#1A0B0C" strokeWidth="2.5" />
                  <text x="95" y="140" textAnchor="middle" fill="#FBF2DF" fontSize="9" fontWeight="bold">Kochi Port</text>
                </svg>
                <div className="grid grid-cols-4 gap-2 justify-items-center">
                  {CHARACTER_LIST.map((c) => (
                    <Link key={c.id} href="/characters" className="group flex flex-col items-center">
                      <CharacterIllustration characterId={c.id} className="w-16 h-20 transition group-hover:-translate-y-1" />
                      <span className="mt-1 text-[10px] font-bold text-[#f2b705]">{c.name.split(' ')[0]}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Core Mechanics */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <OrnamentalDivider label="Simple Rules · Deep Connections" />
        <div className="grid gap-6 md:grid-cols-3">
          <div className="ledger-card rounded-2xl p-6 space-y-2">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#1a0b0c] bg-[#d9381e] text-[#fbf2df]">
              <Train className="h-5 w-5" />
            </div>
            <h3 className="font-display text-xl text-[#4a0e17]">Connect Trade Routes</h3>
            <p className="text-sm text-[#523235] leading-relaxed">
              Link cities, railway stations, and ports. Connected businesses earn +40% income, and
              Port-to-Rail links unlock a +₹500 Trade Bonus!
            </p>
          </div>
          <div className="ledger-card rounded-2xl p-6 space-y-2">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#1a0b0c] bg-[#f2b705] text-[#1a0b0c]">
              <Layers className="h-5 w-5" />
            </div>
            <h3 className="font-display text-xl text-[#4a0e17]">Round Headline Stories</h3>
            <p className="text-sm text-[#523235] leading-relaxed">
              Each round brings a contemporary Indian headline—<em>Late Monsoon Rain</em>,{' '}
              <em>UPI Outage</em>, <em>Festival Sale</em>, or <em>Highway Expansion</em>.
            </p>
          </div>
          <div className="ledger-card rounded-2xl p-6 space-y-2">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#1a0b0c] bg-[#0e7c5b] text-[#fbf2df]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="font-display text-xl text-[#4a0e17]">Secret Objectives</h3>
            <p className="text-sm text-[#523235] leading-relaxed">
              Receive a hidden goal—like <em>Golden Quadrilateral</em>, <em>Silicon Corridor</em>,
              or <em>Sea Lanes</em>—for bonus cash and City Influence!
            </p>
          </div>
        </div>
      </section>

      {/* Regions of Bharat */}
      <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <OrnamentalDivider label="Four Regions of Bharat" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {regions.map(([id, meta]) => (
            <div key={id} className="ledger-card rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2">
                <span
                  className="h-4 w-4 rounded-sm border-2 border-[#1a0b0c] shrink-0"
                  style={{ backgroundColor: meta.color }}
                />
                <h3 className="font-display text-lg text-[#1a0b0c]">{meta.name}</h3>
              </div>
              <p className="text-xs text-[#523235]">{meta.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 ledger-card rounded-2xl p-6 sm:p-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-[#1a0b0c] bg-[#0e6ba8] text-[#fbf2df]">
              <Compass className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-display text-2xl text-[#4a0e17]">Ready to connect Bharat?</h3>
              <p className="text-sm text-[#523235]">
                Create a room with a 6-letter code or play against AI entrepreneurs in 15 minutes.
              </p>
            </div>
          </div>
          <Link
            href="/play"
            className="maximalist-btn-red inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold uppercase tracking-wider"
          >
            <span>Play Jugaad Junction</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
