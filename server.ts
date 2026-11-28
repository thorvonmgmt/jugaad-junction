import fs from 'fs';
import { createServer } from 'http';
import path from 'path';
import next from 'next';
import { Server } from 'socket.io';
import { executeBotTurnStep } from './src/engine/bot';
import { CHARACTER_LIST } from './src/engine/characters';
import {
  connectRoute,
  createInitialGameState,
  createPlayer,
  endTurn,
  playActionCard,
  proposeTrade,
  resolvePendingChoice,
  respondTrade,
  rollAndMove,
  startGame,
} from './src/engine/engine';
import { CharacterId, GameState } from './src/engine/types';

const dev = process.env.NODE_ENV !== 'production' && !process.argv.includes('--prod');
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

const rooms = new Map<string, GameState>();
const botTimers = new Map<string, NodeJS.Timeout>();

const DATA_DIR = path.join(process.cwd(), 'data');
const HISTORY_FILE = path.join(DATA_DIR, 'match-history.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function recordMatchHistory(state: GameState) {
  if (state.phase !== 'finished' || !state.insightsReport) return;
  try {
    ensureDataDir();
    const existing = fs.existsSync(HISTORY_FILE)
      ? JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf-8'))
      : [];
    const entry = {
      roomId: state.roomId,
      finishedAt: new Date().toISOString(),
      rounds: state.round,
      winnerId: state.winnerId,
      winReason: state.winReason,
      routesCount: state.routes.length,
      players: state.insightsReport,
    };
    existing.unshift(entry);
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(existing.slice(0, 50), null, 2));
  } catch (err) {
    console.error('Failed to record match history:', err);
  }
}

function sanitizeStateForBroadcast(state: GameState): GameState {
  return {
    ...state,
    players: state.players.map((p) => ({
      ...p,
      sessionToken: '', // Never leak session tokens to other clients
    })),
  };
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

function scheduleBotIfNeeded(io: Server, roomId: string) {
  const existing = botTimers.get(roomId);
  if (existing) {
    clearTimeout(existing);
    botTimers.delete(roomId);
  }

  const state = rooms.get(roomId);
  if (!state || state.phase !== 'playing') return;

  const current = state.players[state.currentTurnIndex];
  if (!current || !current.isBot) return;

  const timer = setTimeout(() => {
    const s = rooms.get(roomId);
    if (!s || s.phase !== 'playing') return;
    try {
      const progressed = executeBotTurnStep(s);
      if ((s.phase as GameState['phase']) === 'finished') {
        recordMatchHistory(s);
      }
      io.to(roomId).emit('room:state', sanitizeStateForBroadcast(s));
      if (progressed && (s.phase as GameState['phase']) === 'playing') {
        scheduleBotIfNeeded(io, roomId);
      }
    } catch (err) {
      console.error('Bot step error:', err);
    }
  }, 850);

  botTimers.set(roomId, timer);
}

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    handle(req, res);
  });

  const io = new Server(httpServer, {
    path: '/socket.io',
    cors: { origin: '*' },
  });

  io.on('connection', (socket) => {
    let joinedRoomId: string | null = null;
    let boundToken: string | null = null;

    const emitError = (message: string) => {
      socket.emit('room:error', { message });
    };

    const broadcastRoom = (roomId: string) => {
      const state = rooms.get(roomId);
      if (!state) return;
      if (state.phase === 'finished') {
        recordMatchHistory(state);
      }
      io.to(roomId).emit('room:state', sanitizeStateForBroadcast(state));
      scheduleBotIfNeeded(io, roomId);
    };

    socket.on(
      'room:create',
      (payload: { playerName: string; characterId: CharacterId; sessionToken: string }) => {
        const roomId = generateRoomCode();
        const state = createInitialGameState(roomId);
        const playerId = `p_${Math.random().toString(36).slice(2, 9)}`;
        const player = createPlayer(
          playerId,
          payload.sessionToken,
          (payload.playerName || 'Entrepreneur').trim().slice(0, 20),
          payload.characterId || 'meera',
          false
        );
        player.ready = true;
        state.players.push(player);
        rooms.set(roomId, state);

        joinedRoomId = roomId;
        boundToken = payload.sessionToken;
        socket.join(roomId);
        socket.emit('room:joined', { roomId, playerId });
        broadcastRoom(roomId);
      }
    );

    socket.on(
      'room:join',
      (payload: {
        roomId: string;
        playerName: string;
        characterId: CharacterId;
        sessionToken: string;
      }) => {
        const roomId = (payload.roomId || '').trim().toUpperCase();
        const state = rooms.get(roomId);
        if (!state) {
          return emitError(`Room "${roomId}" not found. Check the code and try again.`);
        }

        // Reconnection check
        const existing = state.players.find((p) => p.sessionToken === payload.sessionToken);
        if (existing) {
          existing.connected = true;
          joinedRoomId = roomId;
          boundToken = payload.sessionToken;
          socket.join(roomId);
          socket.emit('room:joined', { roomId, playerId: existing.id });
          return broadcastRoom(roomId);
        }

        if (state.phase !== 'lobby') {
          return emitError('This match is already in progress.');
        }
        if (state.players.length >= 4) {
          return emitError('Room is full (maximum 4 players).');
        }

        const takenChars = new Set(state.players.map((p) => p.characterId));
        const chosenChar = takenChars.has(payload.characterId)
          ? CHARACTER_LIST.find((c) => !takenChars.has(c.id))?.id ?? 'meera'
          : payload.characterId;

        const playerId = `p_${Math.random().toString(36).slice(2, 9)}`;
        const player = createPlayer(
          playerId,
          payload.sessionToken,
          (payload.playerName || 'Merchant').trim().slice(0, 20),
          chosenChar,
          false
        );
        state.players.push(player);

        joinedRoomId = roomId;
        boundToken = payload.sessionToken;
        socket.join(roomId);
        socket.emit('room:joined', { roomId, playerId });
        broadcastRoom(roomId);
      }
    );

    socket.on(
      'room:select_character',
      (payload: { roomId: string; sessionToken: string; characterId: CharacterId }) => {
        const state = rooms.get(payload.roomId);
        if (!state || state.phase !== 'lobby') return;
        const player = state.players.find((p) => p.sessionToken === payload.sessionToken);
        if (!player) return;
        const taken = state.players.some(
          (p) => p.id !== player.id && p.characterId === payload.characterId
        );
        if (taken) return emitError('That character is already chosen by another player.');
        player.characterId = payload.characterId;
        broadcastRoom(payload.roomId);
      }
    );

    socket.on('room:toggle_ready', (payload: { roomId: string; sessionToken: string }) => {
      const state = rooms.get(payload.roomId);
      if (!state || state.phase !== 'lobby') return;
      const player = state.players.find((p) => p.sessionToken === payload.sessionToken);
      if (!player) return;
      player.ready = !player.ready;
      broadcastRoom(payload.roomId);
    });

    socket.on('room:add_bot', (payload: { roomId: string; sessionToken: string }) => {
      const state = rooms.get(payload.roomId);
      if (!state || state.phase !== 'lobby') return;
      if (state.players.length >= 4) return emitError('Maximum 4 players reached.');
      const taken = new Set(state.players.map((p) => p.characterId));
      const available = CHARACTER_LIST.find((c) => !taken.has(c.id));
      if (!available) return;

      const botId = `bot_${Math.random().toString(36).slice(2, 8)}`;
      const bot = createPlayer(
        botId,
        `bot_tok_${botId}`,
        `${available.name.split(' ')[0]} (AI)`,
        available.id,
        true
      );
      state.players.push(bot);
      broadcastRoom(payload.roomId);
    });

    socket.on('room:start', (payload: { roomId: string; sessionToken: string }) => {
      const state = rooms.get(payload.roomId);
      if (!state || state.phase !== 'lobby') return;
      if (state.players.length < 2) {
        return emitError('Need at least 2 players (or add an AI Entrepreneur) to start.');
      }
      if (!state.players.every((p) => p.ready)) {
        return emitError('All players must be ready before starting.');
      }
      try {
        startGame(state);
        broadcastRoom(payload.roomId);
      } catch (err) {
        emitError(err instanceof Error ? err.message : 'Unable to start game.');
      }
    });

    socket.on('game:roll', (payload: { roomId: string; sessionToken: string }) => {
      const state = rooms.get(payload.roomId);
      if (!state || state.phase !== 'playing') return;
      const player = state.players.find((p) => p.sessionToken === payload.sessionToken);
      if (!player) return;
      try {
        rollAndMove(state, player.id);
        broadcastRoom(payload.roomId);
      } catch (err) {
        emitError(err instanceof Error ? err.message : 'Cannot roll right now.');
      }
    });

    socket.on(
      'game:decide',
      (payload: {
        roomId: string;
        sessionToken: string;
        choiceId: string;
        targetSpaceIndex?: number;
      }) => {
        const state = rooms.get(payload.roomId);
        if (!state || state.phase !== 'playing') return;
        const player = state.players.find((p) => p.sessionToken === payload.sessionToken);
        if (!player) return;
        try {
          resolvePendingChoice(state, player.id, payload.choiceId, payload.targetSpaceIndex);
          broadcastRoom(payload.roomId);
        } catch (err) {
          emitError(err instanceof Error ? err.message : 'Invalid decision.');
        }
      }
    );

    socket.on(
      'game:play_card',
      (payload: { roomId: string; sessionToken: string; cardId: string }) => {
        const state = rooms.get(payload.roomId);
        if (!state || state.phase !== 'playing') return;
        const player = state.players.find((p) => p.sessionToken === payload.sessionToken);
        if (!player) return;
        try {
          playActionCard(state, player.id, payload.cardId);
          broadcastRoom(payload.roomId);
        } catch (err) {
          emitError(err instanceof Error ? err.message : 'Cannot play card.');
        }
      }
    );

    socket.on(
      'game:connect_route',
      (payload: {
        roomId: string;
        sessionToken: string;
        fromIndex: number;
        toIndex: number;
      }) => {
        const state = rooms.get(payload.roomId);
        if (!state || state.phase !== 'playing') return;
        const player = state.players.find((p) => p.sessionToken === payload.sessionToken);
        if (!player) return;
        try {
          connectRoute(state, player.id, Number(payload.fromIndex), Number(payload.toIndex));
          broadcastRoom(payload.roomId);
        } catch (err) {
          emitError(err instanceof Error ? err.message : 'Cannot connect route.');
        }
      }
    );

    socket.on(
      'game:propose_trade',
      (payload: {
        roomId: string;
        sessionToken: string;
        toPlayerId: string;
        offeredCash: number;
        requestedSpaceIndex: number;
      }) => {
        const state = rooms.get(payload.roomId);
        if (!state || state.phase !== 'playing') return;
        const player = state.players.find((p) => p.sessionToken === payload.sessionToken);
        if (!player) return;
        try {
          proposeTrade(
            state,
            player.id,
            payload.toPlayerId,
            Number(payload.offeredCash),
            Number(payload.requestedSpaceIndex)
          );
          broadcastRoom(payload.roomId);
        } catch (err) {
          emitError(err instanceof Error ? err.message : 'Invalid trade offer.');
        }
      }
    );

    socket.on(
      'game:respond_trade',
      (payload: { roomId: string; sessionToken: string; accept: boolean }) => {
        const state = rooms.get(payload.roomId);
        if (!state || state.phase !== 'playing') return;
        const player = state.players.find((p) => p.sessionToken === payload.sessionToken);
        if (!player) return;
        try {
          respondTrade(state, player.id, payload.accept);
          broadcastRoom(payload.roomId);
        } catch (err) {
          emitError(err instanceof Error ? err.message : 'Cannot respond to trade.');
        }
      }
    );

    socket.on('game:end_turn', (payload: { roomId: string; sessionToken: string }) => {
      const state = rooms.get(payload.roomId);
      if (!state || state.phase !== 'playing') return;
      const player = state.players.find((p) => p.sessionToken === payload.sessionToken);
      if (!player) return;
      try {
        endTurn(state, player.id);
        broadcastRoom(payload.roomId);
      } catch (err) {
        emitError(err instanceof Error ? err.message : 'Cannot end turn.');
      }
    });

    socket.on('game:chat', (payload: { roomId: string; sessionToken: string; text: string }) => {
      const state = rooms.get(payload.roomId);
      if (!state) return;
      const player = state.players.find((p) => p.sessionToken === payload.sessionToken);
      if (!player) return;
      const clean = (payload.text || '').trim().slice(0, 140);
      if (!clean) return;
      state.chat.push({
        id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        senderName: player.name,
        text: clean,
        timestamp: Date.now(),
      });
      if (state.chat.length > 40) state.chat.shift();
      broadcastRoom(payload.roomId);
    });

    socket.on('disconnect', () => {
      if (joinedRoomId && boundToken) {
        const state = rooms.get(joinedRoomId);
        if (state) {
          const p = state.players.find((pl) => pl.sessionToken === boundToken);
          if (p) {
            p.connected = false;
            io.to(joinedRoomId).emit('room:state', sanitizeStateForBroadcast(state));
          }
        }
      }
    });
  });

  httpServer.listen(port, () => {
    console.log(`> The Living Ledger ready on http://${hostname}:${port}`);
  });
});
