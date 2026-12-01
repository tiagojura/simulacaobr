import { describe, expect, it } from 'vitest';
import {
  CONFIG_LIMITS,
  DEFAULT_CONFIG,
  EMPTY_RESULTS,
  ZONE_META,
  applyResultToEntry,
  assignContinentalZones,
  buildStandings,
  formatGoalDifference,
  formatPercent,
  formatSigned,
  getConfigSummary,
  getHeadToHead,
  getMatchResultLabel,
  getMaxPoints,
  getOutcomeForTeam,
  getResultOutcome,
  getTeamSituation,
  getZoneCounts,
  isResultValid,
  nextScore,
  sortStandings,
  validateConfig,
} from '../utils/calculations';
import { INITIAL_STANDINGS } from '../data/initialStandings';
import { MATCHES } from '../data/matches';

const withResults = (overrides) => ({ ...EMPTY_RESULTS, ...overrides });
const initialTotalPoints = INITIAL_STANDINGS.reduce((sum, entry) => sum + entry.points, 0);

function makeEntry(teamId, overrides = {}) {
  return {
    teamId,
    points: 50,
    wins: 15,
    goalDifference: 5,
    goalsFor: 40,
    basePosition: 10,
    redCards: null,
    yellowCards: null,
    ...overrides,
  };
}

function reorderTable(moveId, targetPosition) {
  const ids = INITIAL_STANDINGS.map((entry) => entry.teamId).filter((id) => id !== moveId);
  ids.splice(targetPosition - 1, 0, moveId);
  return ids.map((teamId, index) => ({
    teamId,
    position: index + 1,
    points: 100 - index,
    played: 38,
  }));
}

describe('isResultValid', () => {
  it('aceita placares inteiros entre 0 e 99', () => {
    expect(isResultValid({ home: 0, away: 0 })).toBe(true);
    expect(isResultValid({ home: 3, away: 2 })).toBe(true);
    expect(isResultValid({ home: 20, away: 20 })).toBe(true);
    expect(isResultValid({ home: 99, away: 0 })).toBe(true);
  });

  it('rejeita nulos, frações, negativos e valores fora do intervalo', () => {
    expect(isResultValid(null)).toBe(false);
    expect(isResultValid(undefined)).toBe(false);
    expect(isResultValid({})).toBe(false);
    expect(isResultValid({ home: 1 })).toBe(false);
    expect(isResultValid({ home: -1, away: 0 })).toBe(false);
    expect(isResultValid({ home: 0, away: 1.5 })).toBe(false);
    expect(isResultValid({ home: 100, away: 0 })).toBe(false);
    expect(isResultValid({ home: '1', away: 0 })).toBe(false);
    expect(isResultValid({ home: Number.NaN, away: 0 })).toBe(false);
  });
});

describe('buildStandings', () => {
  it('reproduz exatamente a tabela inicial quando a rodada não foi simulada', () => {
    const standings = buildStandings();

    expect(standings.completed).toBe(0);
    expect(standings.remaining).toBe(10);
    expect(standings.isFinal).toBe(false);
    expect(standings.isPartial).toBe(false);
    expect(standings.table).toHaveLength(20);
    expect(standings.table.map((entry) => entry.teamId)).toEqual(
      INITIAL_STANDINGS.map((entry) => entry.teamId),
    );
    standings.table.forEach((entry, index) => {
      expect(entry.position).toBe(index + 1);
      expect(entry.played).toBe(37);
      expect(entry.maxPoints).toBe(entry.points + 3);
      expect(entry.zone).toBeDefined();
      expect(entry.zoneMeta).toBe(ZONE_META[entry.zone]);
    });
  });

  it('recalcula pontos, vitórias, gols e jogos após uma vitória em casa', () => {
    const standings = buildStandings(withResults({ m1: { home: 3, away: 1 } }));
    const flamengo = standings.table.find((entry) => entry.teamId === 'flamengo');
    const chapecoense = standings.table.find((entry) => entry.teamId === 'chapecoense');

    expect(flamengo).toMatchObject({
      position: 1,
      points: 84,
      played: 38,
      wins: 25,
      draws: 9,
      losses: 4,
      goalsFor: 79,
      goalsAgainst: 34,
      goalDifference: 45,
      maxPoints: 84,
    });
    expect(chapecoense).toMatchObject({
      position: 20,
      points: 24,
      played: 38,
      wins: 5,
      draws: 9,
      losses: 24,
      goalsFor: 38,
      goalsAgainst: 77,
      goalDifference: -39,
      maxPoints: 24,
    });
    expect(standings.completed).toBe(1);
    expect(standings.remaining).toBe(9);
    expect(standings.isPartial).toBe(true);
    expect(standings.isFinal).toBe(false);
  });

  it('distribui um ponto por lado em caso de empate', () => {
    const standings = buildStandings(withResults({ m3: { home: 1, away: 1 } }));
    const santos = standings.table.find((entry) => entry.teamId === 'santos');
    const botafogo = standings.table.find((entry) => entry.teamId === 'botafogo');

    expect(santos).toMatchObject({ points: 54, draws: 12, played: 38, goalsFor: 55, goalsAgainst: 54 });
    expect(botafogo).toMatchObject({ points: 44, draws: 11, played: 38, goalsFor: 49, goalsAgainst: 61 });
  });

  it('computa corretamente a vitória do visitante', () => {
    const standings = buildStandings(withResults({ m2: { home: 0, away: 2 } }));
    const vasco = standings.table.find((entry) => entry.teamId === 'vasco');
    const vitoria = standings.table.find((entry) => entry.teamId === 'vitoria');

    expect(vasco).toMatchObject({ points: 50, losses: 16, goalsFor: 49, goalsAgainst: 54 });
    expect(vitoria).toMatchObject({ points: 47, wins: 13, goalsFor: 46, goalsAgainst: 57 });
  });

  it('fecha a rodada com 10 jogos e 380 partidas computadas', () => {
    const results = Object.fromEntries(MATCHES.map((match) => [match.id, { home: 1, away: 0 }]));
    const standings = buildStandings(results);

    expect(standings.completed).toBe(10);
    expect(standings.remaining).toBe(0);
    expect(standings.isFinal).toBe(true);
    expect(standings.isPartial).toBe(false);
    expect(standings.table.every((entry) => entry.played === 38)).toBe(true);
    expect(standings.table.reduce((sum, entry) => sum + entry.played, 0)).toBe(760);
    expect(standings.table.reduce((sum, entry) => sum + entry.points, 0)).toBe(
      initialTotalPoints + 30,
    );
    expect(standings.table.reduce((sum, entry) => sum + entry.goalsFor, 0)).toBe(
      standings.table.reduce((sum, entry) => sum + entry.goalsAgainst, 0),
    );
    expect(standings.table.map((entry) => entry.position)).toEqual(
      Array.from({ length: 20 }, (_, index) => index + 1),
    );
  });

  it('ignora placares inválidos e não altera a tabela', () => {
    const standings = buildStandings(
      withResults({
        m1: { home: -1, away: 0 },
        m2: { home: 1.2, away: 0 },
        m3: { home: 100, away: 0 },
        m4: '2-1',
      }),
    );

    expect(standings.completed).toBe(0);
    expect(standings.table.map((entry) => entry.teamId)).toEqual(
      INITIAL_STANDINGS.map((entry) => entry.teamId),
    );
  });

  it('mantém o teto de pontos apenas para quem ainda não jogou', () => {
    const standings = buildStandings(withResults({ m1: { home: 2, away: 0 } }));
    const flamengo = standings.table.find((entry) => entry.teamId === 'flamengo');
    const palmeiras = standings.table.find((entry) => entry.teamId === 'palmeiras');

    expect(flamengo.maxPoints).toBe(84);
    expect(palmeiras.maxPoints).toBe(77);
  });
});

describe('getHeadToHead', () => {
  it('usa a base da temporada e sinaliza disponibilidade', () => {
    expect(getHeadToHead('vasco', 'vitoria')).toEqual({
      pointsA: 0,
      pointsB: 6,
      goalDiffA: -2,
      goalDiffB: 2,
      available: true,
    });
  });

  it('soma o resultado da 38ª rodada ao confronto direto', () => {
    const h2h = getHeadToHead('vasco', 'vitoria', withResults({ m2: { home: 2, away: 0 } }));
    expect(h2h).toEqual({
      pointsA: 3,
      pointsB: 6,
      goalDiffA: 0,
      goalDiffB: 0,
      available: true,
    });
  });

  it('é simétrico ao inverter a ordem dos clubes', () => {
    const direct = getHeadToHead('vasco', 'vitoria', withResults({ m2: { home: 2, away: 0 } }));
    const reversed = getHeadToHead('vitoria', 'vasco', withResults({ m2: { home: 2, away: 0 } }));

    expect(reversed.pointsA).toBe(direct.pointsB);
    expect(reversed.pointsB).toBe(direct.pointsA);
    expect(reversed.goalDiffA).toBe(direct.goalDiffB);
    expect(reversed.goalDiffB).toBe(direct.goalDiffA);
  });

  it('informa indisponibilidade para um par sem dados', () => {
    expect(getHeadToHead('time-a', 'time-b')).toEqual({
      pointsA: 0,
      pointsB: 0,
      goalDiffA: 0,
      goalDiffB: 0,
      available: false,
    });
  });
});

describe('sortStandings — Art. 15 do REC 2026', () => {
  it('ordena por pontos, do maior para o menor', () => {
    const sorted = sortStandings([
      makeEntry('a', { points: 40 }),
      makeEntry('b', { points: 60 }),
      makeEntry('c', { points: 50 }),
    ]);
    expect(sorted.map((entry) => entry.teamId)).toEqual(['b', 'c', 'a']);
  });

  it('aplica vitórias antes do saldo de gols', () => {
    const sorted = sortStandings([
      makeEntry('a', { wins: 16, goalDifference: 0 }),
      makeEntry('b', { wins: 15, goalDifference: 20 }),
    ]);
    expect(sorted.map((entry) => entry.teamId)).toEqual(['a', 'b']);
  });

  it('aplica saldo de gols antes dos gols pró', () => {
    const sorted = sortStandings([
      makeEntry('a', { goalDifference: 5, goalsFor: 50 }),
      makeEntry('b', { goalDifference: 8, goalsFor: 30 }),
    ]);
    expect(sorted.map((entry) => entry.teamId)).toEqual(['b', 'a']);
  });

  it('aplica gols pró quando vitórias e saldo empatam', () => {
    const sorted = sortStandings([
      makeEntry('a', { goalsFor: 45 }),
      makeEntry('b', { goalsFor: 40 }),
    ]);
    expect(sorted.map((entry) => entry.teamId)).toEqual(['a', 'b']);
  });

  it('aplica confronto direto entre exatamente dois clubes', () => {
    const sorted = sortStandings([
      makeEntry('vasco', { basePosition: 10 }),
      makeEntry('vitoria', { basePosition: 13 }),
    ]);
    // Vasco tem melhor posição-base, mas o Vitória venceu o confronto direto por 6 a 0.
    expect(sorted.map((entry) => entry.teamId)).toEqual(['vitoria', 'vasco']);
  });

  it('inclui o resultado da 38ª rodada no confronto direto', () => {
    const pair = [
      makeEntry('bragantino', { basePosition: 9 }),
      makeEntry('fluminense', { basePosition: 4 }),
    ];

    // Base 2 a 2 nos pontos e 2 a 2 nos gols: cai na posição-base.
    expect(sortStandings(pair).map((entry) => entry.teamId)).toEqual([
      'fluminense',
      'bragantino',
    ]);

    // Vitória do Bragantino por 2 a 0 na 38ª rodada vira o confronto direto.
    expect(
      sortStandings(pair, withResults({ m5: { home: 2, away: 0 } })).map(
        (entry) => entry.teamId,
      ),
    ).toEqual(['bragantino', 'fluminense']);
  });

  it('não aplica confronto direto quando três clubes empatam em pontos', () => {
    const sorted = sortStandings([
      makeEntry('flamengo', { wins: 16, basePosition: 1 }),
      makeEntry('vasco', { wins: 15, basePosition: 10 }),
      makeEntry('vitoria', { wins: 15, basePosition: 13 }),
    ]);
    // O confronto direto favoreceria o Vitória sobre o Vasco, mas o Art. 15 §2º
    // manda pular o critério quando o empate em pontos envolve mais de dois clubes.
    expect(sorted.map((entry) => entry.teamId)).toEqual(['flamengo', 'vasco', 'vitoria']);
  });

  it('não aplica confronto direto em empate triplo completo', () => {
    const sorted = sortStandings([
      makeEntry('flamengo', { basePosition: 1 }),
      makeEntry('vasco', { basePosition: 10 }),
      makeEntry('vitoria', { basePosition: 13 }),
    ]);
    expect(sorted.map((entry) => entry.teamId)).toEqual(['flamengo', 'vasco', 'vitoria']);
  });

  it('usa menos cartões vermelhos como quinto critério', () => {
    const sorted = sortStandings([
      makeEntry('bragantino', { basePosition: 9, redCards: 1 }),
      makeEntry('fluminense', { basePosition: 4, redCards: 4 }),
    ]);
    expect(sorted.map((entry) => entry.teamId)).toEqual(['bragantino', 'fluminense']);
  });

  it('usa menos cartões amarelos quando os vermelhos empatam', () => {
    const sorted = sortStandings([
      makeEntry('bragantino', { basePosition: 9, redCards: 2, yellowCards: 2 }),
      makeEntry('fluminense', { basePosition: 4, redCards: 2, yellowCards: 5 }),
    ]);
    expect(sorted.map((entry) => entry.teamId)).toEqual(['bragantino', 'fluminense']);
  });

  it('cai para a posição-base quando não há cartões disponíveis', () => {
    const sorted = sortStandings([
      makeEntry('bragantino', { basePosition: 9 }),
      makeEntry('fluminense', { basePosition: 4 }),
    ]);
    expect(sorted.map((entry) => entry.teamId)).toEqual(['fluminense', 'bragantino']);
  });

  it('usa o identificador como desempate final determinístico', () => {
    const sorted = sortStandings([
      makeEntry('bbb', { basePosition: 5 }),
      makeEntry('aaa', { basePosition: 5 }),
    ]);
    expect(sorted.map((entry) => entry.teamId)).toEqual(['aaa', 'bbb']);
  });
});

describe('assignContinentalZones', () => {
  it('distribui as zonas padrão da tabela inicial', () => {
    const table = buildStandings().table;
    const { zoneByTeam } = assignContinentalZones(table, DEFAULT_CONFIG);

    expect(zoneByTeam.flamengo).toBe('champion');
    expect(zoneByTeam.palmeiras).toBe('libertadores-grupo');
    expect(zoneByTeam.athletico).toBeUndefined();
    expect(zoneByTeam['athletico-pr']).toBe('libertadores-grupo');
    expect(zoneByTeam.bahia).toBe('libertadores-pre');
    expect(zoneByTeam.santos).toBe('libertadores-pre');
    expect(zoneByTeam['atletico-mg']).toBe('sudamericana');
    expect(zoneByTeam.vitoria).toBe('sudamericana');
    expect(zoneByTeam.corinthians).toBe('neutro');
    expect(zoneByTeam.internacional).toBe('rebaixamento');
    expect(zoneByTeam.gremio).toBe('rebaixamento');
  });

  it('conta corretamente cada zona', () => {
    const table = buildStandings().table;
    const counts = getZoneCounts(table);

    expect(counts).toEqual({
      champion: 1,
      'libertadores-grupo': 4,
      'libertadores-pre': 2,
      'libertadores-extra': 0,
      sudamericana: 6,
      neutro: 3,
      rebaixamento: 4,
    });
    expect(Object.values(counts).reduce((sum, value) => sum + value, 0)).toBe(20);
  });

  it('limita a soma continental a 16 clubes, priorizando a Libertadores', () => {
    const table = buildStandings().table;
    const result = assignContinentalZones(table, {
      libertadoresDirect: 10,
      libertadoresPrelim: 6,
      sudamericana: 10,
      gremioCopaBrasil: false,
    });

    expect(result.config).toEqual({
      libertadoresDirect: 10,
      libertadoresPrelim: 6,
      sudamericana: 0,
      gremioCopaBrasil: false,
    });
    expect(result.directIds.size).toBe(10);
    expect(result.prelimIds.size).toBe(6);
    expect(result.sudamericanaIds.size).toBe(0);
  });

  it('atribui a vaga extra ao Grêmio quando ele está fora do Z-4 e não classificado', () => {
    const table = reorderTable('gremio', 12);
    const result = assignContinentalZones(table, DEFAULT_CONFIG);

    expect(result.specialIds.has('gremio')).toBe(true);
    expect(result.libertadoresIds.has('gremio')).toBe(true);
    expect(result.zoneByTeam.gremio).toBe('libertadores-extra');
    expect(result.sudamericanaIds.has('gremio')).toBe(false);
    expect(result.sudamericanaIds.size).toBe(6);
  });

  it('não atribui a vaga extra se o Grêmio estiver rebaixado', () => {
    const table = reorderTable('gremio', 18);
    const result = assignContinentalZones(table, DEFAULT_CONFIG);

    expect(result.specialIds.has('gremio')).toBe(false);
    expect(result.zoneByTeam.gremio).toBe('rebaixamento');
  });

  it('não atribui a vaga extra se o Grêmio já estiver na Libertadores', () => {
    const table = reorderTable('gremio', 3);
    const result = assignContinentalZones(table, DEFAULT_CONFIG);

    expect(result.specialIds.has('gremio')).toBe(false);
    expect(result.zoneByTeam.gremio).toBe('libertadores-grupo');
  });

  it('respeita a opção de desligar a vaga da Copa do Brasil', () => {
    const table = reorderTable('gremio', 12);
    const result = assignContinentalZones(table, {
      ...DEFAULT_CONFIG,
      gremioCopaBrasil: false,
    });

    expect(result.specialIds.size).toBe(0);
    expect(result.zoneByTeam.gremio).toBe('sudamericana');
  });
});

describe('configuração continental', () => {
  it('valida a configuração padrão', () => {
    expect(validateConfig(DEFAULT_CONFIG)).toEqual({ valid: true, errors: [] });
    expect(getConfigSummary(DEFAULT_CONFIG)).toMatchObject({
      libertadores: 7,
      totalContinental: 13,
    });
  });

  it('rejeita valores fora dos limites e frações', () => {
    expect(validateConfig({ ...DEFAULT_CONFIG, libertadoresDirect: 0 }).valid).toBe(false);
    expect(validateConfig({ ...DEFAULT_CONFIG, libertadoresDirect: 2.5 }).valid).toBe(false);
    expect(validateConfig({ ...DEFAULT_CONFIG, libertadoresPrelim: 7 }).valid).toBe(false);
    expect(validateConfig({ ...DEFAULT_CONFIG, sudamericana: -1 }).valid).toBe(false);
  });

  it('rejeita soma continental acima de 16 clubes', () => {
    const result = validateConfig({
      ...DEFAULT_CONFIG,
      libertadoresDirect: 10,
      libertadoresPrelim: 6,
      sudamericana: 1,
    });
    expect(result.valid).toBe(false);
    expect(result.errors.join(' ')).toMatch(/16/);
  });

  it('aceita exatamente o limite de 16 clubes', () => {
    expect(
      validateConfig({
        ...DEFAULT_CONFIG,
        libertadoresDirect: 10,
        libertadoresPrelim: 6,
        sudamericana: 0,
      }).valid,
    ).toBe(true);
  });

  it('expõe limites coerentes para a interface', () => {
    expect(CONFIG_LIMITS.libertadoresDirect).toEqual({ min: 1, max: 10 });
    expect(CONFIG_LIMITS.libertadoresPrelim).toEqual({ min: 0, max: 6 });
    expect(CONFIG_LIMITS.sudamericana).toEqual({ min: 0, max: 10 });
  });
});

describe('situação matemática dos clubes', () => {
  const standings = buildStandings();
  const entry = (teamId) => standings.table.find((item) => item.teamId === teamId);

  it('confirma o título e as vagas do Flamengo com uma rodada de antecedência', () => {
    const situation = getTeamSituation(
      entry('flamengo'),
      standings.table,
      DEFAULT_CONFIG,
      EMPTY_RESULTS,
    );

    expect(situation).toMatchObject({
      played: false,
      outcome: null,
      maxPoints: 84,
      championConfirmed: true,
      championPossible: true,
      directGuaranteed: true,
      directPossible: true,
      prelimGuaranteed: true,
      prelimPossible: true,
      safeFromRelegation: true,
      canStillBeRelegated: false,
    });
  });

  it('confirma o rebaixamento da Chapecoense', () => {
    const situation = getTeamSituation(
      entry('chapecoense'),
      standings.table,
      DEFAULT_CONFIG,
      EMPTY_RESULTS,
    );

    expect(situation).toMatchObject({
      relegatedConfirmed: true,
      safeFromRelegation: false,
      championConfirmed: false,
      championPossible: false,
      directPossible: false,
      prelimPossible: false,
      canStillBeRelegated: true,
    });
  });

  it('não confirma o rebaixamento do Grêmio, que ainda pode alcançar 44 pontos', () => {
    const situation = getTeamSituation(
      entry('gremio'),
      standings.table,
      DEFAULT_CONFIG,
      EMPTY_RESULTS,
    );

    expect(situation.maxPoints).toBe(44);
    expect(situation.relegatedConfirmed).toBe(false);
    expect(situation.safeFromRelegation).toBe(false);
    expect(situation.canStillBeRelegated).toBe(true);
  });

  it('reflete o resultado já simulado do clube', () => {
    const withResult = buildStandings(withResults({ m1: { home: 2, away: 1 } }));
    const flamengo = withResult.table.find((item) => item.teamId === 'flamengo');
    const situation = getTeamSituation(
      flamengo,
      withResult.table,
      DEFAULT_CONFIG,
      withResults({ m1: { home: 2, away: 1 } }),
    );

    expect(situation.played).toBe(true);
    expect(situation.outcome).toBe('win');
    expect(situation.maxPoints).toBe(84);
    expect(situation.opponentId).toBe('chapecoense');
  });
});

describe('utilitários de partida e formatação', () => {
  it('aplica 3, 1 ou 0 pontos por resultado', () => {
    const win = {
      played: 0,
      points: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
    };
    applyResultToEntry(win, { home: 2, away: 1 }, 'home');
    expect(win).toMatchObject({ points: 3, wins: 1, goalsFor: 2, goalsAgainst: 1, played: 1 });

    const draw = {
      played: 0,
      points: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
    };
    applyResultToEntry(draw, { home: 1, away: 1 }, 'away');
    expect(draw).toMatchObject({ points: 1, draws: 1, goalsFor: 1, goalsAgainst: 1 });

    const loss = {
      played: 0,
      points: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
    };
    applyResultToEntry(loss, { home: 2, away: 1 }, 'away');
    expect(loss).toMatchObject({ points: 0, losses: 1, goalsFor: 1, goalsAgainst: 2 });
  });

  it('calcula o teto de pontos com e sem resultado', () => {
    const flamengo = { teamId: 'flamengo', points: 81 };
    expect(getMaxPoints(flamengo)).toBe(84);
    // Quando o jogo já foi computado, o pontos da entrada já inclui o resultado.
    expect(
      getMaxPoints({ teamId: 'flamengo', points: 84 }, withResults({ m1: { home: 1, away: 0 } })),
    ).toBe(84);
    expect(getMaxPoints({ teamId: 'sem-jogo', points: 10 })).toBe(10);
  });

  it('identifica o resultado do ponto de vista de cada clube', () => {
    const match = MATCHES[0];
    expect(getOutcomeForTeam(match, { home: 2, away: 0 }, 'flamengo')).toBe('win');
    expect(getOutcomeForTeam(match, { home: 2, away: 0 }, 'chapecoense')).toBe('loss');
    expect(getOutcomeForTeam(match, { home: 1, away: 1 }, 'flamengo')).toBe('draw');
    expect(getOutcomeForTeam(match, null, 'flamengo')).toBe(null);
    expect(getResultOutcome({ home: 2, away: 1 })).toBe('home');
    expect(getResultOutcome({ home: 1, away: 2 })).toBe('away');
    expect(getResultOutcome({ home: 1, away: 1 })).toBe('draw');
    expect(getResultOutcome(null)).toBe(null);
  });

  it('descreve o resultado da partida', () => {
    expect(getMatchResultLabel(MATCHES[0], { home: 2, away: 0 })).toBe('Vitória do Flamengo');
    expect(getMatchResultLabel(MATCHES[0], { home: 0, away: 1 })).toBe(
      'Vitória do Chapecoense',
    );
    expect(getMatchResultLabel(MATCHES[0], { home: 1, away: 1 })).toBe('Empate');
    expect(getMatchResultLabel(MATCHES[0], null)).toBe('Não simulada');
  });

  it('limita o próximo placar entre 0 e 20', () => {
    expect(nextScore(19, 5)).toBe(20);
    expect(nextScore(0, -1)).toBe(0);
    expect(nextScore('3', 2)).toBe(5);
    expect(nextScore(Number.NaN, 1)).toBe(1);
  });

  it('formata saldo, porcentagem e valores com sinal', () => {
    expect(formatGoalDifference(5)).toBe('+5');
    expect(formatGoalDifference(0)).toBe('0');
    expect(formatGoalDifference(-3)).toBe('-3');
    expect(formatPercent(73.684)).toBe('73,7%');
    expect(formatSigned(5)).toBe('+5');
    expect(formatSigned(-2)).toBe('-2');
  });
});
