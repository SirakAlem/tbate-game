import { Router } from 'express';
import aiEngine from '../services/aiEngine.js';
import gameState from '../services/gameState.js';
import combat from '../services/combatEngine.js';
import contextManager from '../services/contextManager.js';
import progression from '../services/progressionEngine.js';
import db from '../database.js';

const router = Router();

// Main game action - player makes a choice
router.post('/action', async (req, res) => {
  try {
    const { playerId, message, choiceId } = req.body;
    if (!playerId || !message) {
      return res.status(400).json({ error: 'playerId and message required' });
    }

    const player = db.get('SELECT * FROM players WHERE id = ?', playerId);
    if (!player) return res.status(404).json({ error: 'Player not found' });
    if (!player.is_alive) return res.status(400).json({ error: 'Player is dead' });

    // Store player's message
    const turnNumber = contextManager.getNextTurnNumber(playerId);
    contextManager.addStoryEntry(playerId, turnNumber, 'user', message);

    // Generate AI response
    const aiResponse = await aiEngine.generateResponse(playerId, message);

    // Store AI response
    contextManager.addStoryEntry(playerId, turnNumber, 'assistant',
      aiResponse.narrative || JSON.stringify(aiResponse)
    );

    // Apply state changes
    let applied = { applied: [], player: gameState.getFullPlayerState(playerId) };
    if (aiResponse.stateChanges) {
      applied = gameState.applyStateChanges(playerId, aiResponse.stateChanges, aiResponse);
    } else if (aiResponse.combat) {
      // Handle combat-only responses
      applied = gameState.applyStateChanges(playerId, {}, aiResponse);
    }

    // Periodically summarize old turns
    const turnsToSummarize = contextManager.summarizeOldTurns(playerId);
    if (turnsToSummarize.length > 5) {
      const summary = await aiEngine.summarizeTurns(turnsToSummarize);
      contextManager.markSummarized(turnsToSummarize.map(t => t.id), summary);
    }

    res.json({
      narrative: aiResponse.narrative,
      choices: aiResponse.choices || [],
      stateChanges: applied.applied,
      player: applied.player,
      combat: aiResponse.combat
    });
  } catch (error) {
    console.error('Game action error:', error);
    res.status(500).json({ error: 'Failed to process action' });
  }
});

// Combat action
router.post('/combat', (req, res) => {
  try {
    const { playerId, action } = req.body;
    if (!playerId || !action) {
      return res.status(400).json({ error: 'playerId and action required' });
    }

    const result = combat.processPlayerAction(playerId, action);
    if (result.error) {
      return res.status(400).json(result);
    }

    // Award XP on victory
    if (result.result === 'victory' && result.xpReward) {
      const xpResult = progression.awardXp(playerId, result.xpReward);
      result.levelUp = xpResult.levelUps.length > 0 ? xpResult : null;
    }

    result.player = gameState.getFullPlayerState(playerId);
    res.json(result);
  } catch (error) {
    console.error('Combat error:', error);
    res.status(500).json({ error: 'Combat action failed' });
  }
});

// Get current game state
router.get('/state/:playerId', (req, res) => {
  const player = gameState.getFullPlayerState(req.params.playerId);
  if (!player) return res.status(404).json({ error: 'Player not found' });

  const lastStory = db.get(
    'SELECT content FROM story_log WHERE player_id = ? AND role = ? ORDER BY turn_number DESC LIMIT 1',
    req.params.playerId, 'assistant'
  );

  res.json({ player, lastNarrative: lastStory?.content || null });
});

// Advance mana core
router.post('/advance-core', (req, res) => {
  const { playerId } = req.body;
  const result = progression.advanceCore(playerId);
  if (!result.advanced && !result.canAdvance) {
    return res.status(400).json(result);
  }
  result.player = gameState.getFullPlayerState(playerId);
  res.json(result);
});

// Rest (heal)
router.post('/rest', (req, res) => {
  const { playerId } = req.body;
  const player = db.get('SELECT * FROM players WHERE id = ?', playerId);
  if (!player) return res.status(404).json({ error: 'Player not found' });
  if (player.is_in_combat) return res.status(400).json({ error: 'Cannot rest in combat' });

  progression.healPlayer(playerId, player.hp_max, player.mp_max);
  res.json({ message: 'Fully rested', player: gameState.getFullPlayerState(playerId) });
});

// Revive (after death)
router.post('/revive', (req, res) => {
  const { playerId } = req.body;
  const player = db.get('SELECT * FROM players WHERE id = ?', playerId);
  if (!player) return res.status(404).json({ error: 'Player not found' });

  db.run('UPDATE players SET is_alive = 1, hp = hp_max, mp = mp_max, gold = MAX(0, gold - 25) WHERE id = ?', playerId);
  db.run('DELETE FROM combat_state WHERE player_id = ?', playerId);

  res.json({
    message: 'You have been revived, but lost 25 gold.',
    player: gameState.getFullPlayerState(playerId)
  });
});

export default router;
