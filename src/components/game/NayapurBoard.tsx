'use client';

import { BOARD_SPACES, DISTRICT_META } from '@/engine/board';
import { CHARACTERS } from '@/engine/characters';
import { calculateRent, isSpaceConnected } from '@/engine/engine';
import { GameState } from '@/engine/types';
import {
  Anchor,
  Building2,
  Dice5,
  Landmark,
  Link2,
  Newspaper,
  ScrollText,
  Sparkles,
  Store,
  Train,
} from 'lucide-react';
import LivingLedgerLogo from '../LivingLedgerLogo';

interface NayapurBoardProps {
  state: GameState;
  onSelectSpace: (spaceIndex: number) => void;
}

function getGridPosition(index: number): { col: number; row: number } {
  if (index === 0) return { col: 1, row: 9 };
  if (index >= 1 && index <= 7) return { col: 1, row: 9 - index };
  if (index === 8) return { col: 1, row: 1 };
  if (index >= 9 && index <= 15) return { col: index - 7, row: 1 };
  if (index === 16) return { col: 9, row: 1 };
  if (index >= 17 && index <= 23) return { col: 9, row: index - 15 };
  if (index === 24) return { col: 9, row: 9 };
  return { col: 9 - (index - 24), row: 9 };
}

function getSpaceIcon(type: string) {
  if (type === 'start' || type === 'railway' || type === 'junction') return Train;
  if (type === 'port') return Anchor;
  if (type === 'heritage') return Landmark;
  if (type === 'market') return Store;
  if (type === 'event') return Sparkles;
  return Building2;
}

export default function NayapurBoard({ state, onSelectSpace }: NayapurBoardProps) {
  const currentPlayer = state.players[state.currentTurnIndex];

  return (
    <div className="w-full max-w-[680px] mx-auto rounded-2xl border-4 border-[#1a0b0c] bg-[#4a0e17] p-1.5 sm:p-2.5 shadow-[8px_8px_0_#1a0b0c]">
      <div
        className="grid grid-cols-9 grid-rows-9 gap-[2px] sm:gap-1 rounded-xl border-2 border-[#f2b705] bg-[#1a0b0c] p-1 aspect-square"
        role="grid"
        aria-label="Jugaad Junction Bharat Board"
      >
        {BOARD_SPACES.map((space) => {
          const { col, row } = getGridPosition(space.index);
          const district = DISTRICT_META[space.district];
          const biz = state.businesses[space.index];
          const owner = biz?.ownerId
            ? state.players.find((p) => p.id === biz.ownerId)
            : null;
          const connected = owner ? isSpaceConnected(state, space.index, owner.id) : false;
          const playersHere = state.players.filter((p) => p.position === space.index);
          const isCorner = space.index % 8 === 0;
          const rent = biz?.ownerId ? calculateRent(state, space.index) : space.baseRent;
          const Icon = getSpaceIcon(space.type);

          return (
            <button
              key={space.index}
              type="button"
              onClick={() => onSelectSpace(space.index)}
              style={{ gridColumnStart: col, gridRowStart: row }}
              className={`relative flex flex-col justify-between rounded-[4px] sm:rounded-md border border-[#1a0b0c] p-0.5 sm:p-1 text-left transition hover:z-10 hover:ring-2 hover:ring-[#f2b705] overflow-hidden ${
                isCorner ? 'bg-[#f4e3c1]' : 'bg-[#fbf2df]'
              }`}
            >
              <div
                className="h-1.5 sm:h-2 w-full rounded-xs shrink-0 border-b border-[#1a0b0c]/40 flex items-center justify-end pr-0.5"
                style={{ backgroundColor: district.color }}
              >
                {connected && <Link2 className="h-2 w-2 text-[#f2b705]" />}
              </div>

              <div className="flex-1 flex flex-col justify-center items-center text-center px-0.5 leading-tight">
                <Icon
                  className="h-2.5 w-2.5 sm:h-3 sm:w-3 mb-0.5 shrink-0 opacity-80"
                  style={{ color: district.color }}
                />
                <span className="text-[6.5px] sm:text-[8.5px] font-bold text-[#1a0b0c] line-clamp-2">
                  {space.name}
                </span>
                {space.cost && (
                  <span className="text-[6px] sm:text-[8px] text-[#523235] font-bold mt-0.5">
                    {owner ? `₹${rent}` : `₹${space.cost}`}
                  </span>
                )}
              </div>

              {owner && (
                <div
                  className="w-full rounded-xs px-0.5 text-[6px] sm:text-[7.5px] font-bold text-white text-center truncate"
                  style={{ backgroundColor: CHARACTERS[owner.characterId].accentColor }}
                >
                  {owner.name.split(' ')[0]} {biz.level === 2 ? '★★' : '★'}
                </div>
              )}

              {playersHere.length > 0 && (
                <div className="absolute inset-x-0 bottom-0.5 flex justify-center gap-0.5 pointer-events-none">
                  {playersHere.map((pl) => (
                    <span
                      key={pl.id}
                      title={pl.name}
                      className={`h-3.5 w-3.5 sm:h-4 sm:w-4 rounded-full border-2 border-[#1a0b0c] text-[7px] sm:text-[9px] font-extrabold text-white flex items-center justify-center shadow ${
                        currentPlayer?.id === pl.id ? 'ring-2 ring-[#f2b705] scale-115' : ''
                      }`}
                      style={{ backgroundColor: CHARACTERS[pl.characterId].accentColor }}
                    >
                      {CHARACTERS[pl.characterId].name[0]}
                    </span>
                  ))}
                </div>
              )}
            </button>
          );
        })}

        {/* Center Royal Courtyard */}
        <div
          style={{ gridColumn: '2 / 9', gridRow: '2 / 9' }}
          className="carpet-bg rounded-xl border-2 border-[#f2b705] p-2 sm:p-4 flex flex-col justify-between overflow-hidden"
        >
          {/* Top Metrics */}
          <div className="flex items-center justify-between gap-1 text-[9px] sm:text-xs">
            <div className="rounded-md border border-[#1a0b0c] bg-[#f2b705] px-2 py-0.5 sm:py-1 font-bold text-[#1a0b0c]">
              Round {state.round}/{state.maxRounds}
            </div>
            <div className="flex items-center gap-1 rounded-md border border-[#1a0b0c] bg-[#fbf2df] px-2 py-0.5 sm:py-1 font-bold text-[#0e6ba8]">
              <Link2 className="h-3 w-3 hidden sm:inline" />
              <span>Routes: {state.routes.length}</span>
            </div>
          </div>

          {/* Center Logo + Active Round Headline */}
          <div className="text-center space-y-1.5 my-auto flex flex-col items-center">
            <div className="w-28 sm:w-48">
              <LivingLedgerLogo size="md" />
            </div>

            {state.lastDice && (
              <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1a0b0c] bg-[#f2b705] px-3 py-0.5 text-xs font-extrabold text-[#1a0b0c]">
                <Dice5 className="h-3.5 w-3.5 text-[#d9381e]" />
                <span>Rolled {state.lastDice[0]}</span>
              </div>
            )}

            {/* Round Headline Banner */}
            <div className="w-full max-w-[290px] rounded-xl border-2 border-[#f2b705] bg-[#2e070d]/95 px-2.5 py-2 text-left">
              <div className="flex items-center gap-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#f2b705]">
                <Newspaper className="h-3 w-3 text-[#d9381e]" />
                <span>{state.currentHeadline.tag}</span>
              </div>
              <p className="font-display text-xs sm:text-sm text-[#fbf2df] leading-snug">
                {state.currentHeadline.headline}
              </p>
              <p className="text-[9px] sm:text-[11px] text-[#e5cfb0] leading-tight mt-0.5">
                {state.currentHeadline.effectText}
              </p>
            </div>
          </div>

          {/* Latest Log Ticker */}
          <div className="rounded-lg border-2 border-[#1a0b0c] bg-[#fbf2df] px-2.5 py-1.5 text-[9.5px] sm:text-xs text-[#1a0b0c] line-clamp-2">
            {state.logs[0] ? (
              <>
                <strong className="text-[#d9381e]">{state.logs[0].actorName}:</strong>{' '}
                {state.logs[0].text}
              </>
            ) : (
              <span className="inline-flex items-center gap-1">
                <ScrollText className="h-3 w-3" /> Tap any city or hub to inspect it.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
