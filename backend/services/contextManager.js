import db from '../database.js';

const RECENT_TURNS = 15;

// Build the 3-tier context for AI
export function buildContext(playerId) {
  const recentLog = db.all(
    'SELECT * FROM story_log WHERE player_id = ? ORDER BY turn_number DESC LIMIT ?',
    playerId, RECENT_TURNS
  );

  // Tier 1: recent full turns
  const recentMessages = recentLog.reverse().map(entry => ({
    role: entry.role,
    content: entry.content
  }));

  // Tier 2: summarized older turns
  const summaries = db.all(
    'SELECT summary FROM story_log WHERE player_id = ? AND is_summarized = 1 AND summary IS NOT NULL ORDER BY turn_number DESC LIMIT 10',
    playerId
  );
  const storySummary = summaries.map(s => s.summary).join('\n');

  // Tier 3: world memory
  const memories = db.all(
    'SELECT category, key, value FROM world_memory WHERE player_id = ? ORDER BY importance DESC LIMIT 30',
    playerId
  );
  const worldMemory = {};
  memories.forEach(m => {
    if (!worldMemory[m.category]) worldMemory[m.category] = [];
    worldMemory[m.category].push(`${m.key}: ${m.value}`);
  });

  return { recentMessages, storySummary, worldMemory };
}

export function addStoryEntry(playerId, turnNumber, role, content) {
  db.run(
    'INSERT INTO story_log (player_id, turn_number, role, content) VALUES (?, ?, ?, ?)',
    playerId, turnNumber, role, content
  );
}

export function getNextTurnNumber(playerId) {
  const result = db.get('SELECT MAX(turn_number) as maxTurn FROM story_log WHERE player_id = ?', playerId);
  return (result?.maxTurn || 0) + 1;
}

export function addWorldMemory(playerId, category, key, value, importance = 5) {
  const existing = db.get('SELECT id FROM world_memory WHERE player_id = ? AND key = ?', playerId, key);
  if (existing) {
    db.run('UPDATE world_memory SET value = ?, importance = ?, category = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      value, importance, category, existing.id
    );
  } else {
    db.run('INSERT INTO world_memory (player_id, category, key, value, importance) VALUES (?, ?, ?, ?, ?)',
      playerId, category, key, value, importance
    );
  }
}

// Summarize old turns to save context
export function summarizeOldTurns(playerId) {
  const unsummarized = db.all(
    `SELECT * FROM story_log WHERE player_id = ? AND is_summarized = 0
     ORDER BY turn_number ASC`,
    playerId
  );

  // Only summarize if we have enough turns beyond the recent window
  const totalTurns = db.get('SELECT COUNT(*) as count FROM story_log WHERE player_id = ?', playerId);
  if (totalTurns.count <= RECENT_TURNS + 5) return [];

  // Get turns to summarize (everything except recent)
  const toSummarize = unsummarized.slice(0, -RECENT_TURNS);
  return toSummarize;
}

export function markSummarized(entryIds, summary) {
  for (const id of entryIds) {
    db.run('UPDATE story_log SET is_summarized = 1, summary = ? WHERE id = ?', summary, id);
  }
}

export default { buildContext, addStoryEntry, getNextTurnNumber, addWorldMemory, summarizeOldTurns, markSummarized };
