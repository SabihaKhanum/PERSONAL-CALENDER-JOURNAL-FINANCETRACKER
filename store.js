// Shared on-device storage helpers for The Soft Edit (used by index.html and budget.html).
const STORE_KEY = 'dreamlife-v2';

function loadData() {
  let d;
  try { d = JSON.parse(localStorage.getItem(STORE_KEY) || localStorage.getItem('dreamlife-v1') || '{}'); } catch { d = {}; }
  d.goals = d.goals || [];
  d.completed = d.completed || {};
  d.settings = d.settings || { available: 90, style: 'balanced' };
  d.reflections = d.reflections || {};
  d.tasks = d.tasks || [];
  d.expenses = d.expenses || [];
  d.income = d.income || 0;
  d.deletedCalendarIds = d.deletedCalendarIds || [];
  d.gcal = d.gcal || {};
  // Give older goals a stable id so tasks can be linked to them.
  d.goals.forEach((g, i) => { if (!g.id) g.id = 'goal-' + Date.now().toString(36) + '-' + i; });
  // Older expenses had a name/category and no time or note.
  d.expenses.forEach(x => {
    if (x.note == null) x.note = x.name || '';
    if (x.time == null) x.time = '';
  });
  return d;
}

function saveData(d) { localStorage.setItem(STORE_KEY, JSON.stringify(d)); }

const pad2 = n => String(n).padStart(2, '0');
const dateKey = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const timeKey = d => pad2(d.getHours()) + ':' + pad2(d.getMinutes());
const today = () => dateKey(new Date());
const fmt = n => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const uid = p => p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

let toastTimer;
function toast(s) {
  const t = document.getElementById('toast');
  t.textContent = s;
  t.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.style.display = 'none'), 2400);
}

function prettyDate(key) {
  if (!key) return '';
  if (key === today()) return 'Today';
  const y = new Date(); y.setDate(y.getDate() - 1);
  const t = new Date(); t.setDate(t.getDate() + 1);
  if (key === dateKey(y)) return 'Yesterday';
  if (key === dateKey(t)) return 'Tomorrow';
  const [Y, M, D] = key.split('-').map(Number);
  return new Date(Y, M - 1, D).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

function prettyTime(t) {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

function registerSW() {
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
}
