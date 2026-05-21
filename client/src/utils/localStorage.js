const SESSIONS_KEY = 'swasthai_sessions';
const CHAT_PREFIX  = 'swasthai_chat_';
const CURRENT_KEY  = 'swasthai_current';

export function getSessions() {
  try { return JSON.parse(localStorage.getItem(SESSIONS_KEY) || '[]'); }
  catch { return []; }
}

function _save(list) {
  try { localStorage.setItem(SESSIONS_KEY, JSON.stringify(list)); } catch {}
}

export function createSession(title = 'New Chat') {
  const id = `sess_${Date.now()}`;
  const session = { id, title: title.slice(0, 50), createdAt: new Date().toISOString() };
  _save([session, ...getSessions()]);
  return id;
}

export function updateSessionTitle(id, title) {
  _save(getSessions().map(s => s.id === id ? { ...s, title: title.slice(0, 50) } : s));
}

export function deleteSession(id) {
  _save(getSessions().filter(s => s.id !== id));
  try { localStorage.removeItem(CHAT_PREFIX + id); } catch {}
}

export function loadSession(id) {
  try { return JSON.parse(localStorage.getItem(CHAT_PREFIX + id) || '[]'); }
  catch { return []; }
}

export function saveSession(id, messages) {
  try { localStorage.setItem(CHAT_PREFIX + id, JSON.stringify(messages)); } catch {}
}

export function getCurrentSessionId() {
  return localStorage.getItem(CURRENT_KEY) || null;
}
export function setCurrentSessionId(id) {
  if (id) localStorage.setItem(CURRENT_KEY, id);
  else localStorage.removeItem(CURRENT_KEY);
}
