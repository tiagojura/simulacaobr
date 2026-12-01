import { DEFAULT_CONFIG, EMPTY_RESULTS, isResultValid } from './calculations';
import { MATCHES } from '../data/matches';

const SHARE_VERSION = 1;

function toBase64Url(value) {
  const encoded = btoa(unescape(encodeURIComponent(value)));
  return encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(value) {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/');
  const padding = padded.length % 4 ? '='.repeat(4 - (padded.length % 4)) : '';
  return decodeURIComponent(escape(atob(padded + padding)));
}

export function encodeShare({ results, config }) {
  const compactResults = MATCHES.map((match) => {
    const result = results[match.id];
    return isResultValid(result) ? `${result.home}-${result.away}` : null;
  });
  const payload = {
    v: SHARE_VERSION,
    r: compactResults,
    c: {
      libertadoresDirect: config.libertadoresDirect,
      libertadoresPrelim: config.libertadoresPrelim,
      sudamericana: config.sudamericana,
      gremioCopaBrasil: config.gremioCopaBrasil,
    },
  };
  return toBase64Url(JSON.stringify(payload));
}

export function decodeShare(token) {
  if (!token) return null;
  try {
    const payload = JSON.parse(fromBase64Url(token));
    if (!payload || payload.v !== SHARE_VERSION || !Array.isArray(payload.r)) return null;
    const results = { ...EMPTY_RESULTS };
    payload.r.forEach((value, index) => {
      const match = MATCHES[index];
      if (!match || typeof value !== 'string') return;
      // Formato estrito "gols-gols", sem sinal, espaços ou lixo.
      const parsed = /^(\d{1,2})-(\d{1,2})$/.exec(value);
      if (!parsed) return;
      const home = Number(parsed[1]);
      const away = Number(parsed[2]);
      if (home <= 99 && away <= 99) {
        results[match.id] = { home, away };
      }
    });
    const config = {
      ...DEFAULT_CONFIG,
      ...(payload.c && typeof payload.c === 'object' ? payload.c : {}),
    };
    return { results, config };
  } catch {
    return null;
  }
}

export function readShareFromLocation(hash = window.location.hash) {
  const queryIndex = hash.indexOf('?');
  if (queryIndex === -1) return null;
  const params = new URLSearchParams(hash.slice(queryIndex + 1));
  return decodeShare(params.get('c'));
}

export function buildShareUrl(token) {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#/simulador?c=${token}`;
}

export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  return ok;
}
