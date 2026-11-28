'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CARD_TEMPLATES } from '@/engine/cards';
import { ArrowRight, Compass, Dice5, Layers, Newspaper, Target, Trophy } from 'lucide-react';
import OrnamentalDivider from '@/components/OrnamentalDivider';

const STEPS = [
  {
    id: 'turn',
    title: '1. Roll One Die & Move',
    icon: Dice5,
    summary: 'Simple, fast turns in 15–20 minutes.',
    details: [
      'Roll one die (1–6) and move your token clockwise across Bharat’s 32 spaces.',
      'Pass Jugaad Central (Space 0) to collect ₹1,500 + ₹150 for every business you own.',
      'Acquire unowned cities, railway stations, ports, markets, or heritage sites—or expand ones you already own.',
    ],
  },
  {
    id: 'routes',
    title: '2. Connect Trade Routes',
    icon: Compass,
    summary: 'Connecting cities multiplies your income.',
    details: [
      'Whenever you own a city, port, or railway station, you can connect an eligible Trade Route on your turn.',
      'Connected businesses earn +40% higher income when rivals land on them!',
      'Port-to-Railway Bonus: Connecting a Port (Kochi, Chennai, Paradip) to a Railway Station gives an instant +₹500 & +2★ Influence!',
    ],
  },
  {
    id: 'headlines',
    title: '3. Round Headline Cards',
    icon: Newspaper,
    summary: 'Contemporary Indian events shape each round.',
    details: [
      'Every round reveals a fresh headline—like Late Monsoon Rain, UPI Outage, Festival Sale, Power Demand Spike, or Highway Expansion.',
      'Plan your purchases and route connections around the active headline!',
    ],
  },
  {
    id: 'objectives',
    title: '4. Secret Objectives',
    icon: Target,
    summary: 'Your hidden path to victory.',
    details: [
      'Each player begins with one secret goal: Golden Quadrilateral, Silicon Corridor, Sea Lanes, Textile Trail, or Heritage Route.',
      'Completing your objective automatically awards bonus Cash and +3★ City Influence!',
    ],
  },
  {
    id: 'win',
    title: '5. Win After 10 Rounds',
    icon: Trophy,
    summary: 'Prosperity Score = Net Worth + Influence × ₹500.',
    details: [
      'After 10 rounds, the entrepreneur with the highest Prosperity Score (Cash + Businesses + Routes + Influence) wins!',
      'A post-match Business Insights summary shows how diversification and route connections shaped your empire.',
    ],
  },
];

export default function HowToPlayPage() {
  const [activeStep, setActiveStep] = useState('turn');
  const current = STEPS.find((s) => s.id === activeStep) ?? STEPS[0];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-10">
      <header className="ledger-card rounded-2xl p-6 sm:p-8 space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d9381e]">
          5-Minute Guide
        </p>
        <h1 className="font-display text-4xl text-[#4a0e17] sm:text-5xl">
          How to Play Jugaad Junction
        </h1>
        <p className="max-w-3xl text-base text-[#523235]">
          Easy for children, families, and friends to learn in five minutes—with strategic route
          building and Secret Objectives.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-5 space-y-2">
          {STEPS.map((step) => {
            const Icon = step.icon;
            const active = step.id === activeStep;
            return (
              <button
                key={step.id}
                onClick={() => setActiveStep(step.id)}
                className={`w-full text-left rounded-xl border-2 p-4 transition flex items-start gap-3 ${
                  active
                    ? 'border-[#1a0b0c] bg-[#f2b705] shadow-[3px_3px_0_#1a0b0c]'
                    : 'border-[#1a0b0c]/40 bg-[#fbf2df] hover:bg-[#f4e3c1]'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0 mt-0.5 text-[#4a0e17]" />
                <div>
                  <p className="font-display font-bold text-[#1a0b0c]">{step.title}</p>
                  <p className="text-xs text-[#523235]">{step.summary}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="md:col-span-7">
          <div className="ledger-card rounded-2xl p-6 sm:p-8 h-full flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#d9381e]">
                <current.icon className="h-4 w-4" />
                <span>Rulebook</span>
              </div>
              <h2 className="font-display text-2xl text-[#4a0e17]">{current.title}</h2>
              <ul className="space-y-3 text-sm leading-relaxed text-[#1a0b0c]">
                {current.details.map((d, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="mt-1.5 h-2 w-2 rotate-45 bg-[#d9381e] shrink-0" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-[#c8922a]/40 flex justify-between items-center">
              <span className="text-xs font-semibold text-[#523235]">Ready to connect Bharat?</span>
              <Link
                href="/play"
                className="maximalist-btn-red inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold uppercase"
              >
                <span>Play Now</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <OrnamentalDivider label="Action Cards" />

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-[#f2b705]">
          <Layers className="h-5 w-5" />
          <h2 className="font-display text-2xl">The 8 Iconic Action Cards</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CARD_TEMPLATES.map((c) => (
            <div key={c.templateId} className="ledger-card rounded-xl p-4 space-y-1.5">
              <h3 className="font-display font-bold text-[#4a0e17]">{c.name}</h3>
              <p className="text-[11px] text-[#d9381e] font-bold">{c.hindiTag}</p>
              <p className="text-xs text-[#1a0b0c] leading-relaxed">{c.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
