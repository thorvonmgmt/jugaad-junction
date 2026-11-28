import {
  connectRoute,
  endTurn,
  getAvailableRoutesForPlayer,
  getBusinessPurchaseCost,
  getBusinessUpgradeCost,
  playActionCard,
  resolvePendingChoice,
  rollAndMove,
} from './engine';
import { GameState } from './types';

export function executeBotTurnStep(state: GameState): boolean {
  if (state.phase !== 'playing') return false;
  const current = state.players[state.currentTurnIndex];
  if (!current || !current.isBot) return false;

  if (state.turnPhase === 'roll') {
    rollAndMove(state, current.id);
    return true;
  }

  if (state.turnPhase === 'decision' && state.pendingDecision?.playerId === current.id) {
    const dec = state.pendingDecision;
    if (dec.type === 'buy_or_skip' && dec.spaceIndex !== undefined) {
      const biz = state.businesses[dec.spaceIndex];
      if (!biz.ownerId) {
        const cost = getBusinessPurchaseCost(current, dec.spaceIndex);
        resolvePendingChoice(state, current.id, current.cash >= cost + 400 ? 'buy' : 'skip');
      } else {
        const cost = getBusinessUpgradeCost(current, dec.spaceIndex);
        resolvePendingChoice(state, current.id, current.cash >= cost + 700 ? 'upgrade' : 'skip');
      }
    } else if (dec.type === 'ledger_event' && dec.event) {
      const affordable =
        dec.event.choices.find((c) => !c.cashDelta || current.cash + c.cashDelta >= 300) ??
        dec.event.choices[0];
      resolvePendingChoice(state, current.id, affordable.id);
    } else if (dec.type === 'connect_route' && dec.routeOptions?.length) {
      const opt = dec.routeOptions[0];
      if (current.cash >= opt.cost + 400) {
        resolvePendingChoice(state, current.id, 'connect', opt.toIndex);
      } else {
        resolvePendingChoice(state, current.id, 'skip');
      }
    } else if (dec.type === 'jugaad_choice') {
      resolvePendingChoice(state, current.id, current.cash < 1500 ? 'cash' : 'move');
    }
    return true;
  }

  if (state.turnPhase === 'action_or_end') {
    const routes = getAvailableRoutesForPlayer(state, current.id);
    if (routes.length > 0 && current.cash >= routes[0].cost + 600) {
      try {
        connectRoute(state, current.id, routes[0].fromIndex, routes[0].toIndex);
        return true;
      } catch {
        // ignore
      }
    }
    if (current.hand.length > 0 && Math.random() < 0.45) {
      try {
        playActionCard(state, current.id, current.hand[0].id);
        return true;
      } catch {
        // ignore
      }
    }
    endTurn(state, current.id);
    return true;
  }

  return false;
}
