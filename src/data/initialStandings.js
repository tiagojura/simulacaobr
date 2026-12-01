/**
 * Classificação inicial da Série A 2026 — 37ª rodada concluída.
 * Fonte de referência: CBF (tabela oficial, consulta de 01/12/2026).
 * Os números foram conferidos contra a matéria da Folha de Pernambuco (01/12/2026)
 * e contra a base histórica de resultados da temporada (Transfermarkt).
 */
export const INITIAL_STANDINGS = [
  { teamId: 'flamengo', position: 1, points: 81, played: 37, wins: 24, draws: 9, losses: 4, goalsFor: 76, goalsAgainst: 33 },
  { teamId: 'palmeiras', position: 2, points: 74, played: 37, wins: 21, draws: 11, losses: 5, goalsFor: 64, goalsAgainst: 29 },
  { teamId: 'cruzeiro', position: 3, points: 69, played: 37, wins: 21, draws: 6, losses: 10, goalsFor: 60, goalsAgainst: 50 },
  { teamId: 'fluminense', position: 4, points: 63, played: 37, wins: 18, draws: 9, losses: 10, goalsFor: 57, goalsAgainst: 43 },
  { teamId: 'athletico-pr', position: 5, points: 57, played: 37, wins: 16, draws: 9, losses: 12, goalsFor: 56, goalsAgainst: 50 },
  { teamId: 'bahia', position: 6, points: 57, played: 37, wins: 15, draws: 12, losses: 10, goalsFor: 52, goalsAgainst: 47 },
  { teamId: 'santos', position: 7, points: 53, played: 37, wins: 14, draws: 11, losses: 12, goalsFor: 54, goalsAgainst: 53 },
  { teamId: 'atletico-mg', position: 8, points: 52, played: 37, wins: 14, draws: 10, losses: 13, goalsFor: 45, goalsAgainst: 43 },
  { teamId: 'bragantino', position: 9, points: 50, played: 37, wins: 14, draws: 8, losses: 15, goalsFor: 46, goalsAgainst: 42 },
  { teamId: 'vasco', position: 10, points: 50, played: 37, wins: 14, draws: 8, losses: 15, goalsFor: 49, goalsAgainst: 52 },
  { teamId: 'sao-paulo', position: 11, points: 48, played: 37, wins: 13, draws: 9, losses: 15, goalsFor: 43, goalsAgainst: 42 },
  { teamId: 'coritiba', position: 12, points: 46, played: 37, wins: 12, draws: 10, losses: 15, goalsFor: 43, goalsAgainst: 54 },
  { teamId: 'vitoria', position: 13, points: 44, played: 37, wins: 12, draws: 8, losses: 17, goalsFor: 44, goalsAgainst: 57 },
  { teamId: 'corinthians', position: 14, points: 44, played: 37, wins: 11, draws: 11, losses: 15, goalsFor: 44, goalsAgainst: 44 },
  { teamId: 'mirassol', position: 15, points: 44, played: 37, wins: 11, draws: 11, losses: 15, goalsFor: 42, goalsAgainst: 49 },
  { teamId: 'botafogo', position: 16, points: 43, played: 37, wins: 11, draws: 10, losses: 16, goalsFor: 48, goalsAgainst: 60 },
  { teamId: 'internacional', position: 17, points: 41, played: 37, wins: 10, draws: 11, losses: 16, goalsFor: 42, goalsAgainst: 49 },
  { teamId: 'gremio', position: 18, points: 41, played: 37, wins: 10, draws: 11, losses: 16, goalsFor: 41, goalsAgainst: 50 },
  { teamId: 'remo', position: 19, points: 32, played: 37, wins: 7, draws: 11, losses: 19, goalsFor: 42, goalsAgainst: 64 },
  { teamId: 'chapecoense', position: 20, points: 24, played: 37, wins: 5, draws: 9, losses: 23, goalsFor: 37, goalsAgainst: 74 },
];

export const DATA_UPDATED_AT = '2026-12-01T12:00:00-03:00';
export const DATA_SOURCE = 'CBF — tabela oficial da Série A 2026';
export const DATA_NOTE =
  'Classificação inicial de 01/12/2026, antes da 38ª rodada. Valores mantidos exatamente como fornecidos no briefing e conferidos com a cobertura da rodada final.';
