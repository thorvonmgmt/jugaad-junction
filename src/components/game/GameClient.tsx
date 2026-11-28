'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { BOARD_SPACES, DISTRICT_META } from '@/engine/board';
import { CHARACTER_LIST, CHARACTERS } from '@/engine/characters';
import {
  calculateRent,
  computeNetWorth,
  connectRoute,
  createInitialGameState,
  createPlayer,
  endTurn,
  getAvailableRoutesForPlayer,
  getBusinessPurchaseCost,
  getBusinessUpgradeCost,
  getOwnerDistrictCount,
  playActionCard,
  proposeTrade,
  resolvePendingChoice,
  respondTrade,
  rollAndMove,
  startGame,
} from '@/engine/engine';
import { executeBotTurnStep } from '@/engine/bot';
import { CharacterId, GameState } from '@/engine/types';
import NayapurBoard from './NayapurBoard';
import ActionCardDrawer from './ActionCardDrawer';
import {
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Dice5,
  Handshake,
  Info,
  Layers,
  Link2,
  MessageSquare,
  Send,
  Sparkles,
  Target,
  Trophy,
  Users,
  X,
} from 'lucide-react';

interface MatchHistoryItem {
  roomId: string;
  finishedAt: string;
  rounds: number;
  winReason: string;
}

export default function GameClient({ initialRoomCode }: { initialRoomCode?: string }) {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);
  const [sessionToken, setSessionToken] = useState('');
  const [myPlayerId, setMyPlayerId] = useState<string | null>(null);
  const [state, setState] = useState<GameState | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Lobby inputs
  const [playerName, setPlayerName] = useState('');
  const [roomInput, setRoomInput] = useState(initialRoomCode ?? '');
  const [selectedChar, setSelectedChar] = useState<CharacterId>('meera');
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [history, setHistory] = useState<MatchHistoryItem[]>([]);

  // Active game UI state
  const [inspectedSpace, setInspectedSpace] = useState<number | null>(null);
  const [mobileDrawer, setMobileDrawer] = useState<'none' | 'cards' | 'routes' | 'log'>('none');
  const [tradeAmount, setTradeAmount] = useState('2200');
  const [chatText, setChatText] = useState('');

  useEffect(() => {
    let tok = localStorage.getItem('tll_session_token');
    if (!tok) {
      tok = `tok_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
      localStorage.setItem('tll_session_token', tok);
    }
    setSessionToken(tok);

    const savedName = localStorage.getItem('tll_player_name');
    if (savedName) setPlayerName(savedName);

    fetch('/api/history')
      .then((r) => r.json())
      .then((d) => setHistory((d.matches || []).slice(0, 5)))
      .catch(() => {});

    const socket = io({ path: '/socket.io', reconnectionAttempts: 2, timeout: 2500 });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      setOfflineMode(false);
      const savedRoom = localStorage.getItem('tll_active_room');
      if (savedRoom && !initialRoomCode) {
        socket.emit('room:join', {
          roomId: savedRoom,
          playerName: savedName || 'Entrepreneur',
          characterId: 'meera',
          sessionToken: tok,
        });
      }
    });

    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', () => {
      setOfflineMode(true);
    });

    socket.on('room:joined', (data: { roomId: string; playerId: string }) => {
      setMyPlayerId(data.playerId);
      localStorage.setItem('tll_active_room', data.roomId);
      setErrorMsg(null);
    });

    socket.on('room:state', (newState: GameState) => {
      setState(newState);
      if (newState.phase === 'finished') {
        localStorage.removeItem('tll_active_room');
      }
    });

    socket.on('room:error', (err: { message: string }) => {
      setErrorMsg(err.message);
      setTimeout(() => setErrorMsg(null), 5000);
    });

    return () => {
      socket.disconnect();
    };
  }, [initialRoomCode]);

  const me = useMemo(
    () => state?.players.find((p) => p.id === myPlayerId) ?? null,
    [state, myPlayerId]
  );
  const currentPlayer = state ? state.players[state.currentTurnIndex] : null;
  const isMyTurn = Boolean(me && currentPlayer && me.id === currentPlayer.id);
  const availableRoutes = useMemo(
    () => (state && me ? getAvailableRoutesForPlayer(state, me.id) : []),
    [state, me]
  );

  useEffect(() => {
    if (!offlineMode || !state || state.phase !== 'playing') return;
    const curr = state.players[state.currentTurnIndex];
    if (!curr || !curr.isBot) return;
    const t = setTimeout(() => {
      const nextState = structuredClone(state);
      executeBotTurnStep(nextState);
      setState(nextState);
    }, 750);
    return () => clearTimeout(t);
  }, [offlineMode, state]);

  function emit(event: string, payload: Record<string, unknown> = {}) {
    if (offlineMode && state && myPlayerId) {
      try {
        const nextState = structuredClone(state);
        const player = nextState.players.find((p) => p.id === myPlayerId);
        if (!player) return;

        if (event === 'room:select_character') {
          player.characterId = payload.characterId as CharacterId;
        } else if (event === 'room:toggle_ready') {
          player.ready = !player.ready;
        } else if (event === 'room:add_bot') {
          if (nextState.players.length < 4) {
            const taken = new Set(nextState.players.map((p) => p.characterId));
            const avail = CHARACTER_LIST.find((c) => !taken.has(c.id));
            if (avail) {
              const bid = `bot_${Math.random().toString(36).slice(2, 7)}`;
              nextState.players.push(
                createPlayer(bid, `bot_${bid}`, `${avail.name.split(' ')[0]} (AI)`, avail.id, true)
              );
            }
          }
        } else if (event === 'room:start') {
          startGame(nextState);
        } else if (event === 'game:roll') {
          rollAndMove(nextState, myPlayerId);
        } else if (event === 'game:decide') {
          resolvePendingChoice(
            nextState,
            myPlayerId,
            String(payload.choiceId),
            payload.targetSpaceIndex !== undefined ? Number(payload.targetSpaceIndex) : undefined
          );
        } else if (event === 'game:connect_route') {
          connectRoute(
            nextState,
            myPlayerId,
            Number(payload.fromIndex),
            Number(payload.toIndex)
          );
        } else if (event === 'game:play_card') {
          playActionCard(nextState, myPlayerId, String(payload.cardId));
        } else if (event === 'game:propose_trade') {
          proposeTrade(
            nextState,
            myPlayerId,
            String(payload.toPlayerId),
            Number(payload.offeredCash),
            Number(payload.requestedSpaceIndex)
          );
        } else if (event === 'game:respond_trade') {
          respondTrade(nextState, myPlayerId, Boolean(payload.accept));
        } else if (event === 'game:end_turn') {
          endTurn(nextState, myPlayerId);
        } else if (event === 'game:chat') {
          nextState.chat.push({
            id: `c_${Date.now()}`,
            senderName: player.name,
            text: String(payload.text || '').slice(0, 140),
            timestamp: Date.now(),
          });
        }
        setState(nextState);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Action failed.');
        setTimeout(() => setErrorMsg(null), 4000);
      }
      return;
    }

    socketRef.current?.emit(event, {
      ...payload,
      roomId: state?.roomId,
      sessionToken,
    });
  }

  function handleCreateRoom() {
    const cleanName = playerName.trim() || 'Entrepreneur';
    localStorage.setItem('tll_player_name', cleanName);
    if (offlineMode) {
      const code = 'LOCAL1';
      const localState = createInitialGameState(code);
      const pid = `p_${Math.random().toString(36).slice(2, 8)}`;
      const mePlayer = createPlayer(pid, sessionToken, cleanName, selectedChar, false);
      mePlayer.ready = true;
      localState.players.push(mePlayer);
      // Pre-add 1 AI opponent for instant solo play
      const botChar = CHARACTER_LIST.find((c) => c.id !== selectedChar) ?? CHARACTER_LIST[1];
      localState.players.push(
        createPlayer('bot_1', 'bot_1', `${botChar.name.split(' ')[0]} (AI)`, botChar.id, true)
      );
      setMyPlayerId(pid);
      setState(localState);
      return;
    }
    socketRef.current?.emit('room:create', {
      playerName: cleanName,
      characterId: selectedChar,
      sessionToken,
    });
  }

  function handleJoinRoom() {
    const cleanName = playerName.trim() || 'Merchant';
    localStorage.setItem('tll_player_name', cleanName);
    socketRef.current?.emit('room:join', {
      roomId: roomInput.trim().toUpperCase(),
      playerName: cleanName,
      characterId: selectedChar,
      sessionToken,
    });
  }

  function handleCopyInvite() {
    if (!state) return;
    const url = `${window.location.origin}/play?room=${state.roomId}`;
    navigator.clipboard.writeText(url);
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  }

  function handleLeaveRoom() {
    localStorage.removeItem('tll_active_room');
    setState(null);
    setMyPlayerId(null);
  }

  // 1. Pre-Room Entry
  if (!state) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
        <div className="ledger-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d9381e]">
              Online Multiplayer · 2–4 Players
            </p>
            <h1 className="font-display text-3xl text-[#4a0e17] sm:text-4xl">
              Enter Jugaad Junction
            </h1>
            <p className="text-sm text-[#523235]">
              Create a private room for friends or join with a 6-character code. Add AI
              entrepreneurs inside the lobby anytime!
            </p>
          </div>

          {errorMsg && (
            <div className="rounded-xl border-2 border-[#d9381e] bg-red-50 px-4 py-3 text-sm text-red-900">
              {errorMsg}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#523235] mb-1.5">
                Your Name
              </label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="e.g., Ananya"
                maxLength={20}
                className="w-full rounded-lg border-2 border-[#1a0b0c] bg-[#fff] px-3.5 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#523235] mb-1.5">
                Choose Entrepreneur
              </label>
              <select
                value={selectedChar}
                onChange={(e) => setSelectedChar(e.target.value as CharacterId)}
                className="w-full rounded-lg border-2 border-[#1a0b0c] bg-[#fff] px-3.5 py-2.5 text-sm outline-none"
              >
                {CHARACTER_LIST.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.abilityName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-xl border-2 border-[#1a0b0c] bg-[#f4e3c1] p-3.5 text-xs text-[#1a0b0c]">
            <strong className="text-[#d9381e]">{CHARACTERS[selectedChar].abilityName}:</strong>{' '}
            {CHARACTERS[selectedChar].abilityDescription}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 pt-2">
            <button
              type="button"
              disabled={!connected && !offlineMode}
              onClick={handleCreateRoom}
              className="maximalist-btn-red rounded-xl px-5 py-3 text-sm font-bold uppercase tracking-wider disabled:opacity-50"
            >
              {offlineMode ? 'Start Solo / AI Match' : 'Create New Room'}
            </button>

            <div className="flex gap-2">
              <input
                type="text"
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                placeholder="ROOM CODE"
                maxLength={6}
                className="w-full rounded-xl border-2 border-[#1a0b0c] bg-[#fff] px-3.5 py-2.5 text-sm font-mono uppercase tracking-widest outline-none"
              />
              <button
                type="button"
                disabled={!connected || roomInput.trim().length < 4}
                onClick={handleJoinRoom}
                className="maximalist-btn-gold rounded-xl px-5 py-2.5 text-sm font-bold uppercase disabled:opacity-50 shrink-0"
              >
                Join
              </button>
            </div>
          </div>
        </div>

        {history.length > 0 && (
          <div className="ledger-card rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-lg text-[#4a0e17]">Recent Matches</h2>
            <div className="space-y-2 text-xs text-[#523235]">
              {history.map((m, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8922a]/40 pb-2 last:border-0"
                >
                  <span>
                    <strong className="text-[#1a0b0c]">Room {m.roomId}</strong> · {m.rounds} rounds
                  </span>
                  <span className="text-[#0e7c5b] font-bold">{m.winReason}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // 2. Lobby Screen
  if (state.phase === 'lobby') {
    const takenChars = new Set(state.players.map((p) => p.characterId));
    const allReady = state.players.length >= 2 && state.players.every((p) => p.ready);

    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
        <div className="ledger-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#1a0b0c]/20 pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#d9381e]">
                Private Room Lobby
              </p>
              <h1 className="font-display text-3xl text-[#4a0e17]">
                Room <span className="font-mono">{state.roomId}</span>
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyInvite}
                className="maximalist-btn-gold inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold"
              >
                {copiedInvite ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedInvite ? 'Copied!' : 'Copy Invite'}</span>
              </button>
              <button
                type="button"
                onClick={handleLeaveRoom}
                className="rounded-lg border-2 border-[#1a0b0c] px-3 py-2 text-xs font-bold text-[#523235]"
              >
                Leave
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border-2 border-[#d9381e] bg-red-50 px-4 py-2.5 text-xs text-red-900">
              {errorMsg}
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#1a0b0c] flex items-center gap-2">
                <Users className="h-4 w-4 text-[#d9381e]" />
                <span>Entrepreneurs ({state.players.length}/4)</span>
              </h2>
              {state.players.length < 4 && (
                <button
                  type="button"
                  onClick={() => emit('room:add_bot')}
                  className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#1a0b0c] bg-[#f4e3c1] px-3 py-1.5 text-xs font-bold text-[#1a0b0c] hover:bg-[#f2b705]"
                >
                  <Bot className="h-3.5 w-3.5" />
                  <span>+ Add AI Player</span>
                </button>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {state.players.map((p) => {
                const char = CHARACTERS[p.characterId];
                return (
                  <div
                    key={p.id}
                    className="rounded-xl border-2 border-[#1a0b0c] bg-[#fff] p-3.5 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="h-9 w-9 rounded-lg border-2 border-[#1a0b0c] flex items-center justify-center font-display font-bold text-white"
                        style={{ backgroundColor: char.accentColor }}
                      >
                        {char.name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#1a0b0c]">
                          {p.name} {p.id === myPlayerId && '(You)'}
                        </p>
                        <p className="text-xs text-[#523235]">{char.name}</p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full border border-[#1a0b0c] px-2.5 py-0.5 text-[11px] font-bold ${
                        p.ready ? 'bg-[#0e7c5b] text-white' : 'bg-[#f4e3c1] text-[#523235]'
                      }`}
                    >
                      {p.ready ? 'Ready' : 'Waiting'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {me && (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#523235]">
                Select Character
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {CHARACTER_LIST.map((char) => {
                  const isMine = me.characterId === char.id;
                  const takenByOther = takenChars.has(char.id) && !isMine;
                  return (
                    <button
                      key={char.id}
                      type="button"
                      disabled={takenByOther}
                      onClick={() => emit('room:select_character', { characterId: char.id })}
                      className={`rounded-xl border-2 p-3 text-left transition ${
                        isMine
                          ? 'border-[#1a0b0c] bg-[#f2b705] shadow-[3px_3px_0_#1a0b0c]'
                          : 'border-[#1a0b0c]/40 bg-[#fff] hover:bg-[#f4e3c1]'
                      } disabled:opacity-40`}
                    >
                      <p className="font-display font-bold text-sm text-[#1a0b0c]">{char.name}</p>
                      <p className="text-[11px] text-[#d9381e] font-bold">{char.abilityName}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#1a0b0c]/20 pt-4">
            <button
              type="button"
              onClick={() => emit('room:toggle_ready')}
              className="rounded-xl border-2 border-[#1a0b0c] bg-[#fff] px-5 py-2.5 text-sm font-bold text-[#1a0b0c]"
            >
              {me?.ready ? 'Unready' : 'Mark Ready'}
            </button>

            <button
              type="button"
              disabled={!allReady}
              onClick={() => emit('room:start')}
              className="maximalist-btn-red rounded-xl px-7 py-2.5 text-sm font-bold uppercase tracking-wider disabled:opacity-40"
            >
              Start Match →
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Post-Match Screen
  if (state.phase === 'finished') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
        <div className="ledger-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <Trophy className="h-10 w-10 text-[#d9381e] mx-auto" />
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d9381e]">
              10 Rounds Complete
            </p>
            <h1 className="font-display text-3xl text-[#4a0e17]">
              Bharat Network Insights
            </h1>
            <p className="text-sm text-[#523235] max-w-xl mx-auto">{state.winReason}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {(state.insightsReport ?? []).map((rep) => (
              <div
                key={rep.playerId}
                className={`rounded-xl border-2 border-[#1a0b0c] p-4 space-y-2 ${
                  rep.playerId === state.winnerId ? 'bg-[#f2b705]/40' : 'bg-[#fff]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#1a0b0c]">
                      {rep.playerName}
                    </h3>
                    <p className="text-xs text-[#523235]">{rep.characterName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-[#523235]">Prosperity</p>
                    <p className="font-bold text-[#d9381e]">
                      {rep.prosperityScore.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs pt-2 border-t border-[#c8922a]/40">
                  <div>
                    <span className="text-[#523235] block">Net Worth</span>
                    <strong>₹{rep.netWorth.toLocaleString('en-IN')}</strong>
                  </div>
                  <div>
                    <span className="text-[#523235] block">Routes</span>
                    <strong>{rep.routesConnected}</strong>
                  </div>
                  <div>
                    <span className="text-[#523235] block">Objective</span>
                    <strong>{rep.objectiveCompleted ? 'Done ✓' : '—'}</strong>
                  </div>
                </div>
                <p className="text-xs text-[#523235] italic pt-1">{rep.takeaway}</p>
              </div>
            ))}
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={handleLeaveRoom}
              className="maximalist-btn-red rounded-xl px-6 py-2.5 text-sm font-bold uppercase"
            >
              Back to Lobby
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. Active Gameplay Screen (Minimal Interface, Maximalist Artwork)
  const inspected = inspectedSpace !== null ? BOARD_SPACES[inspectedSpace] : null;
  const inspectedBiz = inspectedSpace !== null ? state.businesses[inspectedSpace] : null;
  const inspectedOwner = inspectedBiz?.ownerId
    ? state.players.find((p) => p.id === inspectedBiz.ownerId)
    : null;
  const pendingForMe =
    state.pendingDecision && state.pendingDecision.playerId === myPlayerId
      ? state.pendingDecision
      : null;

  return (
    <div className="mx-auto max-w-7xl px-2 py-3 sm:px-4 sm:py-5 pb-24 lg:pb-6">
      {errorMsg && (
        <div className="mb-3 rounded-xl border-2 border-[#d9381e] bg-red-50 px-4 py-2 text-xs font-bold text-red-900">
          {errorMsg}
        </div>
      )}

      {/* Simple Top Player Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
        {state.players.map((p) => {
          const char = CHARACTERS[p.characterId];
          const isTurn = currentPlayer?.id === p.id;
          return (
            <div
              key={p.id}
              className={`rounded-xl border-2 border-[#1a0b0c] px-3 py-2 transition ${
                isTurn ? 'bg-[#f2b705] shadow-[3px_3px_0_#1a0b0c]' : 'bg-[#fbf2df]'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="h-3 w-3 rounded-full border border-[#1a0b0c] shrink-0"
                    style={{ backgroundColor: char.accentColor }}
                  />
                  <span className="text-xs font-bold text-[#1a0b0c] truncate">
                    {p.name} {p.id === myPlayerId && '(You)'}
                  </span>
                </div>
                <span className="text-[11px] font-bold text-[#4a0e17] shrink-0">
                  ★{p.influence}
                </span>
              </div>
              <div className="mt-1 flex items-baseline justify-between text-[11px]">
                <span className="font-extrabold text-[#0e7c5b]">
                  ₹{p.cash.toLocaleString('en-IN')}
                </span>
                <span className="text-[#523235] font-semibold">
                  {p.stats.routesConnected} routes
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Board + Clean Side Panel */}
      <div className="grid gap-4 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8">
          <NayapurBoard state={state} onSelectSpace={(idx) => setInspectedSpace(idx)} />
        </div>

        {/* Desktop Sidebar */}
        <div className="hidden lg:flex lg:col-span-4 flex-col gap-3">
          {/* Turn Controls */}
          <div className="ledger-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#523235]">
                Active Turn
              </span>
              <span className="text-xs font-bold text-[#d9381e]">{currentPlayer?.name}</span>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={!isMyTurn || state.turnPhase !== 'roll'}
                onClick={() => emit('game:roll')}
                className="maximalist-btn-red flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-40"
              >
                <Dice5 className="h-4 w-4" />
                <span>Roll Die</span>
              </button>
              <button
                type="button"
                disabled={!isMyTurn || state.turnPhase !== 'action_or_end'}
                onClick={() => emit('game:end_turn')}
                className="maximalist-btn-gold rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-40"
              >
                End Turn
              </button>
            </div>
          </div>

          {/* Secret Objective */}
          {me?.secretObjective && (
            <div className="ledger-card rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0e7c5b]">
                  <Target className="h-3.5 w-3.5" />
                  Secret Objective
                </span>
                {me.objectiveCompleted && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0e7c5b]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Done!
                  </span>
                )}
              </div>
              <p className="font-display text-base font-bold text-[#4a0e17]">
                {me.secretObjective.title}
              </p>
              <p className="text-xs text-[#523235]">{me.secretObjective.description}</p>
            </div>
          )}

          {/* Connectable Trade Routes */}
          {availableRoutes.length > 0 && (
            <div className="ledger-card rounded-2xl p-4 space-y-2">
              <h3 className="font-display text-sm font-bold text-[#4a0e17] flex items-center gap-1.5">
                <Link2 className="h-4 w-4 text-[#0e6ba8]" />
                <span>Connect a Trade Route</span>
              </h3>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {availableRoutes.map((r) => (
                  <button
                    key={`${r.fromIndex}_${r.toIndex}`}
                    type="button"
                    disabled={!isMyTurn || state.turnPhase === 'decision' || (me?.cash ?? 0) < r.cost}
                    onClick={() =>
                      emit('game:connect_route', { fromIndex: r.fromIndex, toIndex: r.toIndex })
                    }
                    className="w-full rounded-lg border border-[#1a0b0c] bg-[#fff] px-3 py-2 text-left text-xs flex items-center justify-between hover:bg-[#f2b705]/40 disabled:opacity-45"
                  >
                    <span className="font-bold text-[#1a0b0c]">{r.label}</span>
                    <span className="font-bold text-[#0e6ba8]">₹{r.cost}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Cards */}
          <div className="ledger-card rounded-2xl p-4 space-y-2">
            <h3 className="font-display text-base font-bold text-[#4a0e17] flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-[#d9381e]" />
              <span>Action Cards ({me?.hand.length ?? 0})</span>
            </h3>
            <div className="max-h-[210px] overflow-y-auto pr-1">
              <ActionCardDrawer
                cards={me?.hand ?? []}
                canPlay={Boolean(isMyTurn && state.turnPhase !== 'decision')}
                onPlayCard={(cardId) => emit('game:play_card', { cardId })}
              />
            </div>
          </div>

          {/* Log & Chat */}
          <div className="ledger-card rounded-2xl p-4 space-y-2">
            <h3 className="font-display text-sm font-bold text-[#4a0e17]">Activity & Chat</h3>
            <div className="max-h-28 overflow-y-auto space-y-1 text-xs">
              {state.logs.slice(0, 8).map((l) => (
                <div key={l.id} className="border-b border-[#c8922a]/30 pb-1">
                  <strong className="text-[#d9381e]">{l.actorName}:</strong>{' '}
                  <span className="text-[#1a0b0c]">{l.text}</span>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!chatText.trim()) return;
                emit('game:chat', { text: chatText });
                setChatText('');
              }}
              className="flex gap-1.5"
            >
              <input
                type="text"
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder="Chat..."
                className="flex-1 rounded-lg border border-[#1a0b0c] bg-[#fff] px-2.5 py-1 text-xs outline-none"
              />
              <button type="submit" className="rounded-lg bg-[#0e6ba8] px-2.5 py-1 text-white">
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Mobile Compact Bottom Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t-2 border-[#1a0b0c] bg-[#4a0e17] px-2.5 py-2 flex items-center justify-between gap-1.5">
        <button
          type="button"
          onClick={() => setMobileDrawer(mobileDrawer === 'cards' ? 'none' : 'cards')}
          className="rounded-xl border-2 border-[#1a0b0c] bg-[#fbf2df] px-2.5 py-2 text-[11px] font-bold text-[#1a0b0c]"
        >
          Cards ({me?.hand.length ?? 0})
        </button>

        <button
          type="button"
          onClick={() => setMobileDrawer(mobileDrawer === 'routes' ? 'none' : 'routes')}
          className="rounded-xl border-2 border-[#1a0b0c] bg-[#f2b705] px-2.5 py-2 text-[11px] font-bold text-[#1a0b0c]"
        >
          Routes ({availableRoutes.length})
        </button>

        <button
          type="button"
          disabled={!isMyTurn || state.turnPhase !== 'roll'}
          onClick={() => emit('game:roll')}
          className="maximalist-btn-red flex-1 inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-bold disabled:opacity-40"
        >
          <Dice5 className="h-4 w-4" />
          <span>{isMyTurn ? 'Roll' : currentPlayer?.name.split(' ')[0]}</span>
        </button>

        {isMyTurn && state.turnPhase === 'action_or_end' ? (
          <button
            type="button"
            onClick={() => emit('game:end_turn')}
            className="maximalist-btn-gold rounded-xl px-3 py-2 text-xs font-bold"
          >
            End
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setMobileDrawer(mobileDrawer === 'log' ? 'none' : 'log')}
            className="rounded-xl border-2 border-[#1a0b0c] bg-[#fbf2df] p-2 text-[#1a0b0c]"
            aria-label="Open log"
          >
            <MessageSquare className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Mobile Bottom Drawer */}
      {mobileDrawer !== 'none' && (
        <div className="lg:hidden fixed inset-x-0 bottom-14 z-30 max-h-[60vh] overflow-y-auto rounded-t-2xl border-t-2 border-[#1a0b0c] bg-[#fbf2df] p-4 shadow-2xl">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-bold text-[#4a0e17]">
              {mobileDrawer === 'cards'
                ? 'Action Cards & Objective'
                : mobileDrawer === 'routes'
                ? 'Connect Trade Routes'
                : 'Activity Log'}
            </h3>
            <button onClick={() => setMobileDrawer('none')} className="p-1">
              <X className="h-4 w-4" />
            </button>
          </div>
          {mobileDrawer === 'cards' && (
            <div className="space-y-3">
              {me?.secretObjective && (
                <div className="rounded-xl border-2 border-[#1a0b0c] bg-[#f2b705]/30 p-3 text-xs">
                  <strong className="text-[#0e7c5b]">Objective: {me.secretObjective.title}</strong>
                  <p>{me.secretObjective.description}</p>
                </div>
              )}
              <ActionCardDrawer
                cards={me?.hand ?? []}
                canPlay={Boolean(isMyTurn && state.turnPhase !== 'decision')}
                onPlayCard={(cardId) => {
                  emit('game:play_card', { cardId });
                  setMobileDrawer('none');
                }}
              />
            </div>
          )}
          {mobileDrawer === 'routes' && (
            <div className="space-y-2">
              {availableRoutes.length === 0 ? (
                <p className="text-xs text-[#523235]">
                  Acquire a city, port, or railway hub first to unlock route connections.
                </p>
              ) : (
                availableRoutes.map((r) => (
                  <button
                    key={`${r.fromIndex}_${r.toIndex}`}
                    type="button"
                    disabled={!isMyTurn || state.turnPhase === 'decision' || (me?.cash ?? 0) < r.cost}
                    onClick={() => {
                      emit('game:connect_route', { fromIndex: r.fromIndex, toIndex: r.toIndex });
                      setMobileDrawer('none');
                    }}
                    className="w-full rounded-xl border-2 border-[#1a0b0c] bg-[#fff] p-3 text-left text-xs flex items-center justify-between disabled:opacity-45"
                  >
                    <span className="font-bold">{r.label}</span>
                    <span className="font-bold text-[#0e6ba8]">₹{r.cost}</span>
                  </button>
                ))
              )}
            </div>
          )}
          {mobileDrawer === 'log' && (
            <div className="space-y-2 text-xs">
              {state.logs.slice(0, 15).map((l) => (
                <div key={l.id} className="border-b border-[#c8922a]/30 pb-1.5">
                  <strong className="text-[#d9381e]">{l.actorName}:</strong> {l.text}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Pending Decision Modal */}
      {pendingForMe && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="ledger-card w-full max-w-md rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#d9381e]">
              <Sparkles className="h-4 w-4" />
              <span>Your Decision</span>
            </div>

            {pendingForMe.type === 'buy_or_skip' && pendingForMe.spaceIndex !== undefined && me && (
              <>
                <h3 className="font-display text-2xl text-[#4a0e17]">
                  {BOARD_SPACES[pendingForMe.spaceIndex].name}
                </h3>
                <p className="text-sm text-[#523235]">
                  {BOARD_SPACES[pendingForMe.spaceIndex].description}
                </p>
                <div className="rounded-xl border border-[#1a0b0c]/30 bg-[#f4e3c1] p-3 text-xs text-[#1a0b0c]">
                  <strong>Tip:</strong> {BOARD_SPACES[pendingForMe.spaceIndex].financialTip}
                </div>
                <div className="flex gap-2 pt-2">
                  {!state.businesses[pendingForMe.spaceIndex].ownerId ? (
                    <button
                      type="button"
                      disabled={me.cash < getBusinessPurchaseCost(me, pendingForMe.spaceIndex)}
                      onClick={() => emit('game:decide', { choiceId: 'buy' })}
                      className="maximalist-btn-red flex-1 rounded-xl py-2.5 text-sm font-bold disabled:opacity-40"
                    >
                      Acquire (₹{getBusinessPurchaseCost(me, pendingForMe.spaceIndex)})
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={me.cash < getBusinessUpgradeCost(me, pendingForMe.spaceIndex)}
                      onClick={() => emit('game:decide', { choiceId: 'upgrade' })}
                      className="maximalist-btn-red flex-1 rounded-xl py-2.5 text-sm font-bold disabled:opacity-40"
                    >
                      Expand +50% (₹{getBusinessUpgradeCost(me, pendingForMe.spaceIndex)})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => emit('game:decide', { choiceId: 'skip' })}
                    className="rounded-xl border-2 border-[#1a0b0c] bg-[#fff] px-4 py-2.5 text-sm font-bold"
                  >
                    Pass
                  </button>
                </div>
              </>
            )}

            {pendingForMe.type === 'ledger_event' && pendingForMe.event && (
              <>
                <p className="text-xs font-bold text-[#0e6ba8]">{pendingForMe.event.speaker}</p>
                <h3 className="font-display text-2xl text-[#4a0e17]">
                  {pendingForMe.event.title}
                </h3>
                <p className="text-sm text-[#523235]">{pendingForMe.event.narrative}</p>
                <div className="space-y-2">
                  {pendingForMe.event.choices.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => emit('game:decide', { choiceId: c.id })}
                      className="w-full rounded-xl border-2 border-[#1a0b0c] bg-[#fff] p-3 text-left hover:bg-[#f2b705]/30"
                    >
                      <p className="text-sm font-bold text-[#1a0b0c]">{c.label}</p>
                      <p className="text-xs text-[#523235]">{c.effectSummary}</p>
                    </button>
                  ))}
                </div>
              </>
            )}

            {pendingForMe.type === 'connect_route' && pendingForMe.routeOptions && me && (
              <>
                <h3 className="font-display text-2xl text-[#4a0e17]">Freight Junction</h3>
                <p className="text-sm text-[#523235]">{pendingForMe.message}</p>
                <div className="space-y-2">
                  {pendingForMe.routeOptions.map((r) => (
                    <button
                      key={`${r.fromIndex}_${r.toIndex}`}
                      type="button"
                      disabled={me.cash < r.cost}
                      onClick={() =>
                        emit('game:decide', { choiceId: 'connect', targetSpaceIndex: r.toIndex })
                      }
                      className="w-full rounded-xl border-2 border-[#1a0b0c] bg-[#fff] p-3 text-left text-xs flex justify-between hover:bg-[#f2b705]/30 disabled:opacity-40"
                    >
                      <span className="font-bold">{r.label}</span>
                      <span className="font-bold text-[#0e6ba8]">₹{r.cost}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => emit('game:decide', { choiceId: 'skip' })}
                    className="w-full rounded-xl border-2 border-[#1a0b0c] py-2 text-xs font-bold"
                  >
                    Skip for Now
                  </button>
                </div>
              </>
            )}

            {pendingForMe.type === 'jugaad_choice' && (
              <>
                <h3 className="font-display text-2xl text-[#4a0e17]">Jugaad!</h3>
                <p className="text-sm text-[#523235]">{pendingForMe.message}</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => emit('game:decide', { choiceId: 'cash' })}
                    className="maximalist-btn-gold flex-1 rounded-xl py-2.5 text-sm font-bold"
                  >
                    +₹550 Cash
                  </button>
                  <button
                    type="button"
                    onClick={() => emit('game:decide', { choiceId: 'move' })}
                    className="maximalist-btn-red flex-1 rounded-xl py-2.5 text-sm font-bold"
                  >
                    Move +2 Spaces
                  </button>
                </div>
              </>
            )}

            {pendingForMe.type === 'deal_offer' && (
              <>
                <h3 className="font-display text-2xl text-[#4a0e17]">Incoming Offer</h3>
                <p className="text-sm text-[#523235]">{pendingForMe.message}</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => emit('game:respond_trade', { accept: true })}
                    className="maximalist-btn-red flex-1 rounded-xl py-2.5 text-sm font-bold"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => emit('game:respond_trade', { accept: false })}
                    className="flex-1 rounded-xl border-2 border-[#1a0b0c] py-2.5 text-sm font-bold"
                  >
                    Decline
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Space Inspection Modal */}
      {inspected && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <div className="ledger-card w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span
                  className="inline-block rounded-full border border-[#1a0b0c] px-2.5 py-0.5 text-[10px] font-bold text-white mb-1"
                  style={{ backgroundColor: DISTRICT_META[inspected.district].color }}
                >
                  {DISTRICT_META[inspected.district].name} · {inspected.city}
                </span>
                <h3 className="font-display text-2xl text-[#4a0e17]">{inspected.name}</h3>
                <p className="text-xs text-[#523235]">{inspected.hindiSubtitle}</p>
              </div>
              <button onClick={() => setInspectedSpace(null)} className="p-1">
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-sm text-[#1a0b0c]">{inspected.description}</p>

            {inspected.cost && inspectedBiz && (
              <div className="rounded-xl border-2 border-[#1a0b0c] bg-[#fff] p-3.5 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#523235]">Category</span>
                  <strong>{inspected.category}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#523235]">Cost</span>
                  <strong>₹{inspected.cost}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#523235]">Income</span>
                  <strong>
                    ₹{inspectedOwner ? calculateRent(state, inspected.index) : inspected.baseRent}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#523235]">Owner</span>
                  <strong>
                    {inspectedOwner
                      ? `${inspectedOwner.name} (${getOwnerDistrictCount(
                          state,
                          inspectedOwner.id,
                          inspected.index
                        )} in region)`
                      : 'Available'}
                  </strong>
                </div>

                {inspectedOwner && me && inspectedOwner.id !== me.id && (
                  <div className="pt-2 border-t border-[#c8922a]/40 space-y-2">
                    <p className="font-bold text-[#1a0b0c] flex items-center gap-1">
                      <Handshake className="h-3.5 w-3.5 text-[#d9381e]" />
                      <span>Propose Buyout to {inspectedOwner.name}</span>
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={tradeAmount}
                        onChange={(e) => setTradeAmount(e.target.value)}
                        className="w-full rounded-lg border border-[#1a0b0c] px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          emit('game:propose_trade', {
                            toPlayerId: inspectedOwner.id,
                            offeredCash: Number(tradeAmount),
                            requestedSpaceIndex: inspected.index,
                          });
                          setInspectedSpace(null);
                        }}
                        className="maximalist-btn-red rounded-lg px-3 py-1.5 text-xs font-bold shrink-0"
                      >
                        Offer
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="rounded-xl border border-[#1a0b0c]/30 bg-[#f4e3c1] p-3 text-xs text-[#1a0b0c] space-y-1">
              <p className="font-bold flex items-center gap-1 text-[#0e6ba8]">
                <Info className="h-3.5 w-3.5" />
                <span>Heritage & Network Note</span>
              </p>
              <p>{inspected.culturalNote}</p>
              <p className="italic text-[#0e7c5b] font-semibold">{inspected.financialTip}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
