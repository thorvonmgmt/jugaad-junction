import Link from 'next/link';
import { CHARACTER_LIST, SUPPORTING_CHARACTERS } from '@/engine/characters';
import { Sparkles } from 'lucide-react';
import CharacterIllustration from '@/components/CharacterIllustration';
import OrnamentalDivider from '@/components/OrnamentalDivider';

export default function CharactersPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      <header className="ledger-card rounded-2xl p-6 sm:p-8 space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d9381e]">
          Playable Entrepreneurs
        </p>
        <h1 className="font-display text-4xl text-[#4a0e17] sm:text-5xl">
          Four Heirs of The Living Ledger
        </h1>
        <p className="max-w-3xl text-base text-[#523235]">
          Each entrepreneur brings a distinct regional heritage, personal ambition, and balanced
          gameplay ability—rewarding different paths to building Nayapur.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-2">
        {CHARACTER_LIST.map((char) => (
          <div key={char.id} className="ledger-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <CharacterIllustration characterId={char.id} className="w-32 h-36 shrink-0" />
              <div className="space-y-2 text-center sm:text-left">
                <span
                  className="inline-block rounded-full border-2 border-[#1a0b0c] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white"
                  style={{ backgroundColor: char.accentColor }}
                >
                  {char.badgeText}
                </span>
                <h2 className="font-display text-2xl text-[#1a0b0c]">{char.name}</h2>
                <p className="text-xs font-semibold text-[#523235]">
                  Age {char.age} · {char.origin} · {char.title}
                </p>
                <p className="text-sm leading-relaxed text-[#523235]">{char.backstory}</p>
              </div>
            </div>

            <div className="rounded-xl border-2 border-[#1a0b0c] bg-[#f4e3c1] p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#d9381e]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Signature Ability: {char.abilityName}</span>
              </div>
              <p className="text-sm font-medium text-[#1a0b0c]">{char.abilityDescription}</p>
            </div>

            <p className="text-xs text-[#523235]">
              <strong className="text-[#1a0b0c]">Ambition:</strong> {char.ambition}
            </p>
          </div>
        ))}
      </section>

      <OrnamentalDivider label="Citizens & Rivals of Nayapur" />

      <section className="grid gap-4 sm:grid-cols-2">
        {SUPPORTING_CHARACTERS.map((npc) => (
          <div key={npc.name} className="ledger-card rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl text-[#4a0e17]">{npc.name}</h3>
              <span className="rounded-full border border-[#1a0b0c] bg-[#f2b705] px-2.5 py-0.5 text-[11px] font-bold text-[#1a0b0c]">
                {npc.district}
              </span>
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#d9381e]">{npc.role}</p>
            <p className="text-sm italic text-[#1a0b0c]">“{npc.quote}”</p>
            <p className="text-xs text-[#523235]">{npc.bio}</p>
          </div>
        ))}
      </section>

      <div className="text-center pt-2">
        <Link
          href="/play"
          className="maximalist-btn-red inline-flex items-center justify-center rounded-xl px-7 py-3 text-sm font-bold uppercase tracking-wider"
        >
          Choose Your Character & Play →
        </Link>
      </div>
    </div>
  );
}
