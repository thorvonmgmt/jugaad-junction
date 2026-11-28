'use client';

import { ActionCard } from '@/engine/types';
import { Sparkles } from 'lucide-react';

interface ActionCardDrawerProps {
  cards: ActionCard[];
  canPlay: boolean;
  onPlayCard: (cardId: string) => void;
}

const CATEGORY_COLORS: Record<ActionCard['category'], string> = {
  Disruption: 'bg-[#d9381e] text-[#fbf2df]',
  Movement: 'bg-[#0e6ba8] text-[#fbf2df]',
  Economy: 'bg-[#0e7c5b] text-[#fbf2df]',
  Negotiation: 'bg-[#f2b705] text-[#1a0b0c]',
};

export default function ActionCardDrawer({
  cards,
  canPlay,
  onPlayCard,
}: ActionCardDrawerProps) {
  if (cards.length === 0) {
    return (
      <p className="text-xs text-[#523235] italic py-3 text-center">
        No Action Cards in hand. Land on Chai Tapri, Khabar Stalls, or Bazaar Square to draw!
      </p>
    );
  }

  return (
    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
      {cards.map((card) => (
        <div
          key={card.id}
          className="rounded-xl border-2 border-[#1a0b0c] bg-[#fbf2df] p-3 space-y-1.5 shadow-[3px_3px_0_#1a0b0c]"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="font-display text-sm font-bold text-[#4a0e17]">{card.name}</h4>
              <p className="text-[10px] text-[#d9381e] font-bold">{card.hindiTag}</p>
            </div>
            <span
              className={`rounded-full border border-[#1a0b0c] px-2 py-0.5 text-[10px] font-bold ${
                CATEGORY_COLORS[card.category]
              }`}
            >
              {card.category}
            </span>
          </div>

          <p className="text-xs text-[#1a0b0c] leading-snug">{card.description}</p>

          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px] italic text-[#523235] line-clamp-1">
              {card.financialConcept}
            </span>
            <button
              type="button"
              disabled={!canPlay}
              onClick={() => onPlayCard(card.id)}
              className="maximalist-btn-red inline-flex items-center gap-1 rounded-lg px-3 py-1 text-[11px] font-bold disabled:opacity-40 shrink-0"
            >
              <Sparkles className="h-3 w-3 text-[#f2b705]" />
              <span>Play</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
