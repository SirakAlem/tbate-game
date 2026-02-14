import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 60000 // AI responses can take time
});

// Player
export const getSlots = () => api.get('/player/slots').then(r => r.data);
export const getPlayerBySlot = (slot) => api.get(`/player/slot/${slot}`).then(r => r.data);
export const createCharacter = (data) => api.post('/player/create', data).then(r => r.data);
export const deleteSlot = (slot) => api.delete(`/player/slot/${slot}`).then(r => r.data);
export const getPlayer = (id) => api.get(`/player/${id}`).then(r => r.data);

// Game
export const sendAction = (playerId, message, choiceId) =>
  api.post('/game/action', { playerId, message, choiceId }).then(r => r.data);
export const getGameState = (playerId) => api.get(`/game/state/${playerId}`).then(r => r.data);
export const combatAction = (playerId, action) =>
  api.post('/game/combat', { playerId, action }).then(r => r.data);
export const advanceCore = (playerId) =>
  api.post('/game/advance-core', { playerId }).then(r => r.data);
export const rest = (playerId) =>
  api.post('/game/rest', { playerId }).then(r => r.data);
export const revive = (playerId) =>
  api.post('/game/revive', { playerId }).then(r => r.data);
