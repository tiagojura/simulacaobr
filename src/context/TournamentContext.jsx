import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  DEFAULT_CONFIG,
  EMPTY_RESULTS,
  buildStandings,
  cloneEmptyResults,
  getMaxPoints,
  validateConfig,
} from '../utils/calculations';
import { MATCHES } from '../data/matches';
import {
  loadStoredState,
  sanitizeConfig,
  sanitizeHistory,
  sanitizeResults,
  sanitizeScenarios,
  saveStoredState,
} from '../utils/storage';
import {
  buildShareUrl,
  copyText,
  encodeShare,
  readShareFromLocation,
} from '../utils/share';
import { TEAM_BY_ID } from '../data/teams';
import { createRandomResults, simulatePending } from '../utils/simulation';

const TournamentContext = createContext(null);

function makeId(prefix) {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return `${prefix}_${crypto.randomUUID()}`;
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function summarize(results, config) {
  const standings = buildStandings(results, config);
  const leader = standings.table[0];
  const last = standings.table[standings.table.length - 1];
  return {
    leaderId: leader?.teamId,
    leaderPoints: leader?.points,
    lastId: last?.teamId,
    completed: standings.completed,
  };
}

export function TournamentProvider({ children }) {
  const initialRef = useRef(null);
  if (initialRef.current === null) initialRef.current = loadStoredState();
  const initial = initialRef.current;

  const [results, setResults] = useState(() => sanitizeResults(initial?.results));
  const [config, setConfig] = useState(() => sanitizeConfig(initial?.config));
  const [savedScenarios, setSavedScenarios] = useState(() =>
    sanitizeScenarios(initial?.savedScenarios),
  );
  const [history, setHistory] = useState(() => sanitizeHistory(initial?.history));
  const [theme, setTheme] = useState(() => (initial?.theme === 'light' ? 'light' : 'dark'));
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const shareLoaded = useRef(false);

  const notify = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 4200);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    saveStoredState({ results, config, savedScenarios, history, theme });
  }, [results, config, savedScenarios, history, theme]);

  useEffect(() => {
    if (shareLoaded.current) return;
    shareLoaded.current = true;
    const shared = readShareFromLocation();
    if (shared) {
      setResults(shared.results);
      setConfig(sanitizeConfig(shared.config));
      notify('Cenário carregado a partir do link compartilhado.', 'info');
    }
  }, [notify]);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const standings = useMemo(() => buildStandings(results, config), [results, config]);

  const addHistoryEntry = useCallback((label, nextResults, nextConfig) => {
    const entry = {
      id: makeId('hist'),
      at: new Date().toISOString(),
      label,
      results: nextResults,
      config: nextConfig,
    };
    setHistory((current) => [entry, ...current].slice(0, 30));
    return entry;
  }, []);

  const setScore = useCallback((matchId, side, value) => {
    setResults((current) => {
      const match = MATCHES.find((item) => item.id === matchId);
      if (!match) return current;
      const next = { ...current };
      const existing = next[matchId] ?? { home: 0, away: 0 };
      if (value === null || value === '') {
        if (side === 'home') {
          next[matchId] = null;
        } else {
          next[matchId] = null;
        }
        return next;
      }
      const parsed = Number(value);
      if (!Number.isFinite(parsed)) return current;
      const clamped = Math.min(20, Math.max(0, Math.round(parsed)));
      next[matchId] = {
        home: side === 'home' ? clamped : Number.isInteger(existing.home) ? existing.home : 0,
        away: side === 'away' ? clamped : Number.isInteger(existing.away) ? existing.away : 0,
      };
      return next;
    });
  }, []);

  const setMatchResult = useCallback((matchId, result) => {
    setResults((current) => {
      if (!result) return { ...current, [matchId]: null };
      const home = Math.min(20, Math.max(0, Math.round(Number(result.home))));
      const away = Math.min(20, Math.max(0, Math.round(Number(result.away))));
      if (!Number.isFinite(home) || !Number.isFinite(away)) return current;
      return { ...current, [matchId]: { home, away } };
    });
  }, []);

  const simulateAll = useCallback(() => {
    const { results: next, filled } = simulatePending(results);
    if (!filled) {
      notify('Todos os jogos já estão simulados. Use “Modo aleatório” para sortear tudo de novo.', 'info');
      return;
    }
    setResults(next);
    addHistoryEntry(`Jogos pendentes simulados (${filled})`, next, config);
    notify(
      filled === MATCHES.length
        ? 'Os 10 jogos foram simulados com placares aleatórios.'
        : `${filled} jogo(s) pendente(s) receberam placares aleatórios.`,
      'success',
    );
  }, [addHistoryEntry, config, notify, results]);

  const randomize = useCallback(() => {
    const next = createRandomResults();
    setResults(next);
    addHistoryEntry('Modo aleatório — todos os placares sorteados', next, config);
    notify('Modo aleatório: os 10 placares foram sorteados novamente.', 'success');
  }, [addHistoryEntry, config, notify]);

  const clearResults = useCallback(() => {
    const next = cloneEmptyResults();
    setResults(next);
    addHistoryEntry('Rodada limpa — volta ao cenário de 37 rodadas', next, config);
    notify('Placares apagados. Tabela restaurada ao ponto de partida.', 'info');
  }, [addHistoryEntry, config, notify]);

  const restoreOriginal = useCallback(() => {
    const next = cloneEmptyResults();
    setResults(next);
    setConfig(DEFAULT_CONFIG);
    addHistoryEntry('Estado original restaurado', next, DEFAULT_CONFIG);
    notify('Estado original restaurado: 37ª rodada e regulamento padrão.', 'info');
  }, [addHistoryEntry, notify]);

  const updateConfig = useCallback(
    (partial) => {
      setConfig((current) => {
        const next = sanitizeConfig({ ...current, ...partial });
        const check = validateConfig(next);
        if (!check.valid) {
          next.libertadoresDirect = current.libertadoresDirect;
          next.libertadoresPrelim = current.libertadoresPrelim;
          next.sudamericana = current.sudamericana;
          notify(check.errors[0], 'error');
          return next;
        }
        return next;
      });
    },
    [notify],
  );

  const resetConfig = useCallback(() => {
    setConfig(DEFAULT_CONFIG);
    notify('Regulamento padrão restaurado.', 'info');
  }, [notify]);

  const saveScenario = useCallback(
    (name) => {
      const trimmed = String(name ?? '').trim();
      if (!trimmed) {
        notify('Dê um nome ao cenário antes de salvar.', 'error');
        return false;
      }
      const scenario = {
        id: makeId('scn'),
        name: trimmed.slice(0, 60),
        createdAt: new Date().toISOString(),
        results,
        config,
      };
      setSavedScenarios((current) => [scenario, ...current].slice(0, 20));
      notify(`Cenário “${scenario.name}” salvo neste navegador.`, 'success');
      return true;
    },
    [config, notify, results],
  );

  const deleteScenario = useCallback(
    (id) => {
      setSavedScenarios((current) => current.filter((item) => item.id !== id));
      notify('Cenário removido.', 'info');
    },
    [notify],
  );

  const loadScenario = useCallback(
    (id) => {
      const scenario = savedScenarios.find((item) => item.id === id);
      if (!scenario) return;
      setResults(scenario.results);
      setConfig(scenario.config);
      addHistoryEntry(`Cenário carregado: ${scenario.name}`, scenario.results, scenario.config);
      notify(`Cenário “${scenario.name}” aplicado.`, 'success');
    },
    [addHistoryEntry, notify, savedScenarios],
  );

  const recordCurrent = useCallback(
    (label = 'Cenário registrado manualmente') => {
      addHistoryEntry(label, results, config);
      notify('Cenário registrado no histórico.', 'success');
    },
    [addHistoryEntry, config, notify, results],
  );

  const restoreHistory = useCallback(
    (id) => {
      const entry = history.find((item) => item.id === id);
      if (!entry) return;
      setResults(entry.results);
      setConfig(entry.config);
      notify(`Histórico restaurado: ${entry.label}.`, 'success');
    },
    [history, notify],
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    notify('Histórico apagado.', 'info');
  }, [notify]);

  const shareScenario = useCallback(async () => {
    const token = encodeShare({ results, config });
    const url = buildShareUrl(token);
    try {
      const copied = await copyText(url);
      if (copied) {
        notify('Link do cenário copiado para a área de transferência.', 'success');
      } else {
        window.prompt('Copie o link do cenário:', url);
      }
      return url;
    } catch {
      window.prompt('Copie o link do cenário:', url);
      return url;
    }
  }, [config, notify, results]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo(
    () => ({
      results,
      config,
      standings,
      savedScenarios,
      history,
      theme,
      toast,
      notify,
      setScore,
      setMatchResult,
      simulateAll,
      randomize,
      clearResults,
      restoreOriginal,
      updateConfig,
      resetConfig,
      saveScenario,
      deleteScenario,
      loadScenario,
      recordCurrent,
      restoreHistory,
      clearHistory,
      shareScenario,
      toggleTheme,
      summarize,
      maxPointsFor: (teamId) => {
        const entry = standings.table.find((item) => item.teamId === teamId);
        return entry ? getMaxPoints(entry, results) : 0;
      },
      teamName: (teamId) => TEAM_BY_ID[teamId]?.name ?? teamId,
      emptyResults: EMPTY_RESULTS,
    }),
    [
      results,
      config,
      standings,
      savedScenarios,
      history,
      theme,
      toast,
      notify,
      setScore,
      setMatchResult,
      simulateAll,
      randomize,
      clearResults,
      restoreOriginal,
      updateConfig,
      resetConfig,
      saveScenario,
      deleteScenario,
      loadScenario,
      recordCurrent,
      restoreHistory,
      clearHistory,
      shareScenario,
      toggleTheme,
    ],
  );

  return <TournamentContext.Provider value={value}>{children}</TournamentContext.Provider>;
}

export function useTournament() {
  const context = useContext(TournamentContext);
  if (!context) throw new Error('useTournament precisa estar dentro de TournamentProvider.');
  return context;
}
