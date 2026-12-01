import { describe, expect, it } from 'vitest';
import {
  createRandomResults,
  randomScore,
  simulatePending,
} from '../utils/simulation';
import { EMPTY_RESULTS, buildStandings, isResultValid } from '../utils/calculations';
import { MATCHES } from '../data/matches';

const zero = () => 0;
const almostOne = () => 0.999999;

describe('randomScore', () => {
  it('produz placares inteiros de 0 a 4', () => {
    expect(randomScore(zero)).toBe(0);
    expect(randomScore(() => 0.2)).toBe(1);
    expect(randomScore(() => 0.5)).toBe(2);
    expect(randomScore(almostOne)).toBe(4);
  });

  it('nunca ultrapassa 4 mesmo com um gerador degenerado', () => {
    expect(randomScore(() => 1)).toBe(4);
    expect(randomScore(() => 42)).toBe(4);
  });
});

describe('createRandomResults', () => {
  it('sorteia os 10 jogos com placares válidos', () => {
    const results = createRandomResults(() => 0.6);

    expect(Object.keys(results)).toHaveLength(MATCHES.length);
    for (const match of MATCHES) {
      expect(results[match.id]).toEqual({ home: 3, away: 3 });
      expect(isResultValid(results[match.id])).toBe(true);
    }
  });

  it('gera uma tabela final consistente quando aplicada', () => {
    const standings = buildStandings(createRandomResults(almostOne));

    expect(standings.completed).toBe(10);
    expect(standings.isFinal).toBe(true);
    expect(standings.table.every((entry) => entry.played === 38)).toBe(true);
    expect(new Set(standings.table.map((entry) => entry.position)).size).toBe(20);
    expect(standings.table.reduce((sum, entry) => sum + entry.played, 0)).toBe(760);
  });
});

describe('simulatePending', () => {
  it('preenche todos os jogos pendentes sem alterar o objeto original', () => {
    const original = { ...EMPTY_RESULTS };
    const { results, filled } = simulatePending(original, zero);

    expect(filled).toBe(10);
    expect(Object.values(results).every((result) => isResultValid(result))).toBe(true);
    expect(original).toEqual(EMPTY_RESULTS);
  });

  it('preserva resultados já informados', () => {
    const existing = { ...EMPTY_RESULTS, m1: { home: 2, away: 1 }, m5: { home: 0, away: 0 } };
    const { results, filled } = simulatePending(existing, almostOne);

    expect(filled).toBe(8);
    expect(results.m1).toEqual({ home: 2, away: 1 });
    expect(results.m5).toEqual({ home: 0, away: 0 });
    expect(results.m2).toEqual({ home: 4, away: 4 });
  });

  it('substitui resultados inválidos por placares sorteados', () => {
    const existing = { ...EMPTY_RESULTS, m1: { home: -1, away: 0 }, m2: { home: 1.5, away: 2 } };
    const { results, filled } = simulatePending(existing, zero);

    expect(filled).toBe(10);
    expect(results.m1).toEqual({ home: 0, away: 0 });
    expect(results.m2).toEqual({ home: 0, away: 0 });
  });

  it('não preenche nada quando a rodada já está completa', () => {
    const complete = Object.fromEntries(
      MATCHES.map((match) => [match.id, { home: 1, away: 0 }]),
    );
    const { results, filled } = simulatePending(complete, zero);

    expect(filled).toBe(0);
    expect(results).toEqual(complete);
  });
});
