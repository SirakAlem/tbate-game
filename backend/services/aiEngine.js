import Anthropic from '@anthropic-ai/sdk';
import { buildSystemPrompt, buildSummaryPrompt } from '../data/systemPrompt.js';
import contextManager from './contextManager.js';
import db from '../database.js';

let client = null;

function getClient() {
  if (!client) {
    if (!process.env.ANTHROPIC_API_KEY) {
      return null;
    }
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}

// Generate a fallback response when no API key
function generateFallback(player, combatState) {
  if (combatState) {
    return {
      narrative: `You stand before ${combatState.enemy_name}, your mana core pulsing with energy. The creature eyes you warily, ready to strike at any moment. Your ${player.primary_element} mana crackles at your fingertips as you prepare for combat.\n\n[AI offline - using fallback responses. Add ANTHROPIC_API_KEY to .env for full AI experience]`,
      choices: [
        { id: 1, text: 'Attack with your weapon', type: 'combat' },
        { id: 2, text: 'Use an ability', type: 'combat' },
        { id: 3, text: 'Try to flee', type: 'combat' }
      ],
      stateChanges: { hp_change: 0, mp_change: 0, xp_gain: 0, gold_change: 0, location: null, chapter_change: false },
      combat: null,
      worldMemories: []
    };
  }

  const scenes = [
    {
      narrative: `The streets of ${player.current_location} bustle with activity as ${player.name} walks through the crowd. Merchants hawk their wares, and the scent of roasted meat drifts from a nearby tavern. A notice board near the Adventurer's Guild catches your eye - new quests have been posted.\n\n[AI offline - using fallback responses. Add ANTHROPIC_API_KEY to .env for full AI experience]`,
      choices: [
        { id: 1, text: 'Check the quest board', type: 'explore' },
        { id: 2, text: 'Enter the tavern', type: 'explore' },
        { id: 3, text: 'Head to the training grounds', type: 'action' }
      ]
    },
    {
      narrative: `The training grounds are quiet at this hour. ${player.name} can feel the ${player.primary_element} mana coursing through their veins, their ${player.mana_core_color} mana core thrumming with potential. A training dummy stands ready, and the open field offers space to practice.\n\n[AI offline - using fallback responses]`,
      choices: [
        { id: 1, text: 'Practice your abilities on the dummy', type: 'action' },
        { id: 2, text: 'Meditate to strengthen your mana core', type: 'action' },
        { id: 3, text: 'Return to the city center', type: 'explore' }
      ]
    }
  ];

  const scene = scenes[Math.floor(Math.random() * scenes.length)];
  return {
    ...scene,
    stateChanges: { hp_change: 0, mp_change: 0, xp_gain: Math.floor(Math.random() * 5) + 1, gold_change: 0, location: null, chapter_change: false },
    combat: null,
    worldMemories: []
  };
}

export async function generateResponse(playerId, playerMessage) {
  const player = db.get('SELECT * FROM players WHERE id = ?', playerId);
  if (!player) throw new Error('Player not found');

  const context = contextManager.buildContext(playerId);
  const combatState = db.get('SELECT * FROM combat_state WHERE player_id = ? AND is_active = 1', playerId);

  const apiClient = getClient();
  if (!apiClient) {
    return generateFallback(player, combatState);
  }

  const systemPrompt = buildSystemPrompt(player, context, combatState);

  // Build messages array
  const messages = [];

  // Add recent conversation history
  for (const msg of context.recentMessages) {
    messages.push({ role: msg.role, content: msg.content });
  }

  // Add current player message
  messages.push({ role: 'user', content: playerMessage });

  try {
    const response = await apiClient.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 1500,
      system: systemPrompt,
      messages: messages
    });

    const text = response.content[0].text;

    // Parse JSON response
    let parsed;
    try {
      // Try to extract JSON from potential markdown code blocks
      const jsonMatch = text.match(/```json\s*([\s\S]*?)```/) || text.match(/```\s*([\s\S]*?)```/);
      parsed = JSON.parse(jsonMatch ? jsonMatch[1].trim() : text.trim());
    } catch (e) {
      console.error('Failed to parse AI response as JSON:', text);
      // Return the text as narrative with default structure
      parsed = {
        narrative: text,
        choices: [
          { id: 1, text: 'Continue', type: 'action' },
          { id: 2, text: 'Look around', type: 'explore' },
          { id: 3, text: 'Rest', type: 'rest' }
        ],
        stateChanges: { hp_change: 0, mp_change: 0, xp_gain: 0, gold_change: 0 },
        combat: null,
        worldMemories: []
      };
    }

    return parsed;
  } catch (error) {
    console.error('AI API error:', error.message);
    return generateFallback(player, combatState);
  }
}

export async function summarizeTurns(turns) {
  const apiClient = getClient();
  if (!apiClient) {
    return turns.map(t => t.content).join(' ').slice(0, 200) + '...';
  }

  const turnText = turns.map(t => `[${t.role}]: ${t.content}`).join('\n');

  try {
    const response = await apiClient.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 300,
      system: buildSummaryPrompt(),
      messages: [{ role: 'user', content: turnText }]
    });
    return response.content[0].text;
  } catch (error) {
    return turns.map(t => t.content).join(' ').slice(0, 200) + '...';
  }
}

export default { generateResponse, summarizeTurns };
