import { MATCHES } from '../data/matches';
import { cloneEmptyResults, isResultValid } from './calculations';

/**
 * Placar aleatório de 0 a 4. O gerador é injetável para permitir testes
 * determinísticos sem depender de Math.random.
 */
export function randomScore(random = Math.random) {
  return Math.min(4, Math.floor(random() * 5));
}

/** Sorteia os 10 jogos da rodada, ignorando qualquer placar existente. */
export function createRandomResults(random = Math.random) {
  const next = cloneEmptyResults();
  for (const match of MATCHES) {
    next[match.id] = { home: randomScore(random), away: randomScore(random) };
  }
  return next;
}

/**
 * Preenche apenas os jogos ainda não simulados. Placares existentes são
 * preservados. Retorna uma cópia e a quantidade de jogos preenchidos.
 */
export function simulatePending(results, random = Math.random) {
  const next = { ...results };
  let filled = 0;
  for (const match of MATCHES) {
    if (isResultValid(next[match.id])) continue;
    next[match.id] = { home: randomScore(random), away: randomScore(random) };
    filled += 1;
  }
  return { results: next, filled };
}
