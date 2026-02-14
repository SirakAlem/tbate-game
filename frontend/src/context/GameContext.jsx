import { createContext, useContext, useState, useCallback } from 'react';
import * as api from '../services/api';

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [player, setPlayer] = useState(null);
  const [narrative, setNarrative] = useState('');
  const [choices, setChoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stateChanges, setStateChanges] = useState([]);

  const loadPlayer = useCallback(async (playerId) => {
    const state = await api.getGameState(playerId);
    setPlayer(state.player);
    if (state.lastNarrative) setNarrative(state.lastNarrative);
  }, []);

  const sendChoice = useCallback(async (message, choiceId) => {
    if (!player) return;
    setLoading(true);
    try {
      const result = await api.sendAction(player.id, message, choiceId);
      setNarrative(result.narrative);
      setChoices(result.choices || []);
      setStateChanges(result.stateChanges || []);
      if (result.player) setPlayer(result.player);
      return result;
    } finally {
      setLoading(false);
    }
  }, [player]);

  const doCombatAction = useCallback(async (action) => {
    if (!player) return;
    setLoading(true);
    try {
      const result = await api.combatAction(player.id, action);
      if (result.player) setPlayer(result.player);
      return result;
    } finally {
      setLoading(false);
    }
  }, [player]);

  const doRest = useCallback(async () => {
    if (!player) return;
    const result = await api.rest(player.id);
    if (result.player) setPlayer(result.player);
    return result;
  }, [player]);

  const doRevive = useCallback(async () => {
    if (!player) return;
    const result = await api.revive(player.id);
    if (result.player) setPlayer(result.player);
    return result;
  }, [player]);

  const doAdvanceCore = useCallback(async () => {
    if (!player) return;
    const result = await api.advanceCore(player.id);
    if (result.player) setPlayer(result.player);
    return result;
  }, [player]);

  return (
    <GameContext.Provider value={{
      player, setPlayer, narrative, setNarrative, choices, setChoices,
      loading, stateChanges, loadPlayer, sendChoice, doCombatAction,
      doRest, doRevive, doAdvanceCore
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be inside GameProvider');
  return ctx;
}
