import { readJSON, STORAGE_KEYS, writeJSON } from './storage';

/**
 * Per-child local practice attempt persistence helper.
 * Each child's records live under their own AsyncStorage key so one child's
 * attempts are never mixed with or exposed to another child.
 */

export const DAILY_PRACTICE_GOAL = 5;

function keyForChild(childId) {
  return `${STORAGE_KEYS.ATTEMPTS_PREFIX}${childId}`;
}

export async function getChildAttempts(childId) {
  if (!childId) return [];
  const data = await readJSON(keyForChild(childId), []);
  return Array.isArray(data) ? data : [];
}

export async function saveChildAttempt(childId, attempt) {
  if (!childId || !attempt) return false;
  const existing = await getChildAttempts(childId);
  const next = [attempt, ...existing].slice(0, 200);
  return writeJSON(keyForChild(childId), next);
}

export function isSameLocalDay(isoString, referenceDate = new Date()) {
  if (!isoString) return false;
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return false;
  return (
    d.getFullYear() === referenceDate.getFullYear() &&
    d.getMonth() === referenceDate.getMonth() &&
    d.getDate() === referenceDate.getDate()
  );
}

export function countTodayAttempts(attempts, referenceDate = new Date()) {
  if (!Array.isArray(attempts)) return 0;
  return attempts.filter((item) => isSameLocalDay(item.createdAt, referenceDate)).length;
}
