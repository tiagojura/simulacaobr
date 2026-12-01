import { cloneConfig, isResultValid } from './calculations';
import { MATCHES } from '../data/matches';

export const STORAGE_KEY = 'brasileirao-2026-grande-decisao:v1';

export function loadStoredState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function sanitizeResults(raw) {
  const results = Object.fromEntries(MATCHES.map((match) => [match.id, null]));
  if (!raw || typeof raw !== 'object') return results;
  for (const match of MATCHES) {
    const value = raw[match.id];
    if (!value || typeof value !== 'object') continue;
    const home = Number(value.home);
    const away = Number(value.away);
    const candidate = { home, away };
    if (isResultValid(candidate)) results[match.id] = candidate;
  }
  return results;
}

export function sanitizeConfig(raw) {
  const config = cloneConfig(raw ?? {});
  return {
    libertadoresDirect: clampInt(config.libertadoresDirect, 1, 10, 5),
    libertadoresPrelim: clampInt(config.libertadoresPrelim, 0, 6, 2),
    sudamericana: clampInt(config.sudamericana, 0, 10, 6),
    gremioCopaBrasil: Boolean(config.gremioCopaBrasil),
  };
}

function clampInt(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isInteger(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

export function sanitizeScenarios(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => item && typeof item === 'object' && item.id && item.name)
    .slice(0, 30)
    .map((item) => ({
      id: String(item.id),
      name: String(item.name).slice(0, 60),
      createdAt: item.createdAt || new Date().toISOString(),
      results: sanitizeResults(item.results),
      config: sanitizeConfig(item.config),
    }));
}

export function sanitizeHistory(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => item && typeof item === 'object' && item.id)
    .slice(0, 40)
    .map((item) => ({
      id: String(item.id),
      at: item.at || new Date().toISOString(),
      label: String(item.label || 'Cenário'),
      results: sanitizeResults(item.results),
      config: sanitizeConfig(item.config),
    }));
}
