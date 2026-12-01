import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  STORAGE_KEY,
  loadStoredState,
  sanitizeConfig,
  sanitizeHistory,
  sanitizeResults,
  sanitizeScenarios,
  saveStoredState,
} from '../utils/storage';
import { DEFAULT_CONFIG, EMPTY_RESULTS } from '../utils/calculations';
import { MATCHES } from '../data/matches';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
    clear: () => map.clear(),
    _map: map,
  };
}

describe('persistência em localStorage', () => {
  let storage;

  beforeEach(() => {
    storage = createMemoryStorage();
    vi.stubGlobal('localStorage', storage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('salva e recupera o estado completo', () => {
    const state = {
      results: { ...EMPTY_RESULTS, m1: { home: 2, away: 1 } },
      config: { ...DEFAULT_CONFIG, libertadoresDirect: 6 },
      savedScenarios: [],
      history: [],
      theme: 'light',
    };

    expect(saveStoredState(state)).toBe(true);
    expect(storage._map.has(STORAGE_KEY)).toBe(true);
    expect(loadStoredState()).toEqual(state);
  });

  it('retorna nulo quando não há estado salvo', () => {
    expect(loadStoredState()).toBeNull();
  });

  it('retorna nulo quando o JSON está corrompido', () => {
    storage.setItem(STORAGE_KEY, '{json-invalido');
    expect(loadStoredState()).toBeNull();
  });

  it('retorna nulo quando o conteúdo não é um objeto', () => {
    storage.setItem(STORAGE_KEY, JSON.stringify('texto'));
    expect(loadStoredState()).toBeNull();
  });

  it('devolve false quando o armazenamento está indisponível', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    });
    expect(saveStoredState({ theme: 'dark' })).toBe(false);
  });

  it('lida com a ausência total de localStorage', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(loadStoredState()).toBeNull();
    expect(saveStoredState({ theme: 'dark' })).toBe(false);
  });
});

describe('sanitizeResults', () => {
  it('mantém apenas placares válidos e preenche todos os jogos', () => {
    const sanitized = sanitizeResults({
      m1: { home: '2', away: '1' },
      m2: { home: 2, away: 1 },
      m3: { home: -1, away: 0 },
      m4: null,
      m5: { home: 1.2, away: 0 },
      m6: { home: 100, away: 0 },
      extra: { home: 1, away: 1 },
    });

    expect(Object.keys(sanitized)).toHaveLength(MATCHES.length);
    expect(sanitized.m1).toEqual({ home: 2, away: 1 });
    expect(sanitized.m2).toEqual({ home: 2, away: 1 });
    expect(sanitized.m3).toBeNull();
    expect(sanitized.m4).toBeNull();
    expect(sanitized.m5).toBeNull();
    expect(sanitized.m6).toBeNull();
    expect(sanitized.extra).toBeUndefined();
  });

  it('devolve a rodada vazia para entradas inválidas', () => {
    expect(sanitizeResults(null)).toEqual(EMPTY_RESULTS);
    expect(sanitizeResults('x')).toEqual(EMPTY_RESULTS);
    expect(sanitizeResults([])).toEqual(EMPTY_RESULTS);
  });
});

describe('sanitizeConfig', () => {
  it('aplica os padrões quando não há configuração', () => {
    expect(sanitizeConfig(undefined)).toEqual(DEFAULT_CONFIG);
    expect(sanitizeConfig(null)).toEqual(DEFAULT_CONFIG);
  });

  it('limita valores fora do intervalo e descarta chaves desconhecidas', () => {
    const sanitized = sanitizeConfig({
      libertadoresDirect: 99,
      libertadoresPrelim: -3,
      sudamericana: 4.5,
      gremioCopaBrasil: 'sim',
      extra: true,
    });

    expect(sanitized).toEqual({
      libertadoresDirect: 10,
      libertadoresPrelim: 0,
      sudamericana: 6,
      gremioCopaBrasil: true,
    });
    expect(sanitized.extra).toBeUndefined();
  });

  it('converte números textuais inteiros e booleanos', () => {
    expect(sanitizeConfig({ libertadoresDirect: '7' }).libertadoresDirect).toBe(7);
    expect(sanitizeConfig({ gremioCopaBrasil: 0 }).gremioCopaBrasil).toBe(false);
    expect(sanitizeConfig({ gremioCopaBrasil: 1 }).gremioCopaBrasil).toBe(true);
  });
});

describe('sanitizeScenarios', () => {
  it('devolve lista vazia para entradas inválidas', () => {
    expect(sanitizeScenarios(null)).toEqual([]);
    expect(sanitizeScenarios('x')).toEqual([]);
    expect(sanitizeScenarios({})).toEqual([]);
  });

  it('filtra itens sem id ou nome', () => {
    const scenarios = sanitizeScenarios([
      null,
      {},
      { id: 'sem-nome' },
      { name: 'sem-id' },
      { id: 'ok', name: 'Válido' },
    ]);

    expect(scenarios).toHaveLength(1);
    expect(scenarios[0]).toMatchObject({ id: 'ok', name: 'Válido' });
  });

  it('limita a 30 cenários e trunca nomes em 60 caracteres', () => {
    const raw = Array.from({ length: 35 }, (_, index) => ({
      id: `s${index}`,
      name: index === 0 ? 'x'.repeat(100) : `Cenário ${index}`,
      createdAt: '2026-01-01T00:00:00.000Z',
      results: { ...EMPTY_RESULTS, m1: { home: 1, away: 0 } },
      config: { ...DEFAULT_CONFIG },
    }));

    const scenarios = sanitizeScenarios(raw);

    expect(scenarios).toHaveLength(30);
    expect(scenarios[0].id).toBe('s0');
    expect(scenarios[0].name).toHaveLength(60);
    expect(scenarios[29].id).toBe('s29');
    expect(scenarios[0].createdAt).toBe('2026-01-01T00:00:00.000Z');
  });

  it('sanitiza resultados e configuração aninhados', () => {
    const [scenario] = sanitizeScenarios([
      {
        id: 's1',
        name: 'Teste',
        results: { m1: { home: -1, away: 0 }, m2: { home: 2, away: 2 } },
        config: { ...DEFAULT_CONFIG, libertadoresDirect: 99 },
      },
    ]);

    expect(scenario.results.m1).toBeNull();
    expect(scenario.results.m2).toEqual({ home: 2, away: 2 });
    expect(scenario.config.libertadoresDirect).toBe(10);
  });
});

describe('sanitizeHistory', () => {
  it('devolve lista vazia para entradas inválidas', () => {
    expect(sanitizeHistory(null)).toEqual([]);
    expect(sanitizeHistory('x')).toEqual([]);
    expect(sanitizeHistory({})).toEqual([]);
  });

  it('filtra itens sem id, limita a 40 e aplica rótulo padrão', () => {
    const raw = Array.from({ length: 45 }, (_, index) => ({
      id: `h${index}`,
      results: EMPTY_RESULTS,
      config: DEFAULT_CONFIG,
    }));
    raw.push({ results: EMPTY_RESULTS, config: DEFAULT_CONFIG });

    const history = sanitizeHistory(raw);

    expect(history).toHaveLength(40);
    expect(history[0].id).toBe('h0');
    expect(history[39].id).toBe('h39');
    expect(history[0].label).toBe('Cenário');
    expect(history[0].at).toEqual(expect.any(String));
  });

  it('sanitiza resultados e configuração aninhados', () => {
    const [entry] = sanitizeHistory([
      {
        id: 'h1',
        label: 'Rodada 38',
        results: { m1: { home: 1, away: 0 } },
        config: { ...DEFAULT_CONFIG, sudamericana: -2 },
      },
    ]);

    expect(entry.label).toBe('Rodada 38');
    expect(entry.results.m1).toEqual({ home: 1, away: 0 });
    expect(entry.results.m2).toBeNull();
    expect(entry.config.sudamericana).toBe(0);
  });
});
