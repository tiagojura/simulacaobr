import headToHeadData from '../data/headToHead.json';
import { INITIAL_STANDINGS } from '../data/initialStandings';
import { MATCHES, MATCH_BY_TEAM } from '../data/matches';
import { TEAM_BY_ID } from '../data/teams';

export const DEFAULT_CONFIG = {
  libertadoresDirect: 5,
  libertadoresPrelim: 2,
  sudamericana: 6,
  gremioCopaBrasil: true,
};

export const CONFIG_LIMITS = {
  libertadoresDirect: { min: 1, max: 10 },
  libertadoresPrelim: { min: 0, max: 6 },
  sudamericana: { min: 0, max: 10 },
};

export const ZONE_META = {
  champion: {
    label: 'Campeão',
    short: 'Título',
    color: '#f4c95d',
    description: 'Taça de campeão e vaga na Libertadores.',
  },
  'libertadores-grupo': {
    label: 'Libertadores — fase de grupos',
    short: 'Libertadores',
    color: '#19d36b',
    description: 'Vaga direta na fase de grupos da Libertadores.',
  },
  'libertadores-pre': {
    label: 'Libertadores — fase preliminar',
    short: 'Pré-Libertadores',
    color: '#8ee85f',
    description: 'Vaga na etapa preliminar da Libertadores.',
  },
  'libertadores-extra': {
    label: 'Libertadores — vaga extra',
    short: 'Vaga extra',
    color: '#d8ff6a',
    description: 'Vaga adicional por título em outra competição.',
  },
  sudamericana: {
    label: 'Copa Sul-Americana',
    short: 'Sul-Americana',
    color: '#58a6ff',
    description: 'Vaga continental pela classificação do Brasileirão.',
  },
  neutro: {
    label: 'Sem vaga continental',
    short: 'Sem vaga',
    color: '#8b9a93',
    description: 'Posição fora das zonas continentais configuradas.',
  },
  rebaixamento: {
    label: 'Rebaixamento — Série B',
    short: 'Z-4',
    color: '#ff4d61',
    description: 'Zona de rebaixamento: 17º ao 20º.',
  },
};

export const ZONE_ORDER = [
  'champion',
  'libertadores-grupo',
  'libertadores-pre',
  'libertadores-extra',
  'sudamericana',
  'neutro',
  'rebaixamento',
];

export const EMPTY_RESULTS = Object.fromEntries(MATCHES.map((match) => [match.id, null]));

export function isResultValid(result) {
  return Boolean(
    result &&
      Number.isInteger(result.home) &&
      Number.isInteger(result.away) &&
      result.home >= 0 &&
      result.away >= 0 &&
      result.home <= 99 &&
      result.away <= 99,
  );
}

export function cloneEmptyResults() {
  return { ...EMPTY_RESULTS };
}

export function cloneConfig(config = DEFAULT_CONFIG) {
  return { ...DEFAULT_CONFIG, ...config };
}

export function getBaseEntry(teamId) {
  return INITIAL_STANDINGS.find((entry) => entry.teamId === teamId);
}

function cloneBaseEntry(entry) {
  return {
    teamId: entry.teamId,
    basePosition: entry.position,
    points: entry.points,
    played: entry.played,
    wins: entry.wins,
    draws: entry.draws,
    losses: entry.losses,
    goalsFor: entry.goalsFor,
    goalsAgainst: entry.goalsAgainst,
    redCards: entry.redCards ?? null,
    yellowCards: entry.yellowCards ?? null,
  };
}

export function applyResultToEntry(entry, result, side) {
  const goalsFor = side === 'home' ? result.home : result.away;
  const goalsAgainst = side === 'home' ? result.away : result.home;
  entry.played += 1;
  entry.goalsFor += goalsFor;
  entry.goalsAgainst += goalsAgainst;
  if (goalsFor > goalsAgainst) {
    entry.wins += 1;
    entry.points += 3;
  } else if (goalsFor < goalsAgainst) {
    entry.losses += 1;
  } else {
    entry.draws += 1;
    entry.points += 1;
  }
}

const canonicalPair = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

/**
 * Confronto direto da temporada. Os dados-base cobrem as 37 primeiras rodadas
 * (fonte: histórico de resultados da temporada) e o resultado da 38ª rodada é
 * somado quando informado.
 */
export function getHeadToHead(teamA, teamB, results = EMPTY_RESULTS) {
  const key = canonicalPair(teamA, teamB);
  const base = headToHeadData[key];
  if (!base) {
    return { pointsA: 0, pointsB: 0, goalDiffA: 0, goalDiffB: 0, available: false };
  }

  const points = { ...base.points };
  const goals = { ...base.goals };
  const match = MATCHES.find(
    (item) =>
      (item.homeId === teamA && item.awayId === teamB) ||
      (item.homeId === teamB && item.awayId === teamA),
  );
  const result = match ? results[match.id] : null;

  if (match && isResultValid(result)) {
    const aHome = match.homeId === teamA;
    const aGoals = aHome ? result.home : result.away;
    const bGoals = aHome ? result.away : result.home;
    goals[teamA] = (goals[teamA] ?? 0) + aGoals;
    goals[teamB] = (goals[teamB] ?? 0) + bGoals;
    if (aGoals > bGoals) points[teamA] = (points[teamA] ?? 0) + 3;
    else if (aGoals < bGoals) points[teamB] = (points[teamB] ?? 0) + 3;
    else {
      points[teamA] = (points[teamA] ?? 0) + 1;
      points[teamB] = (points[teamB] ?? 0) + 1;
    }
  }

  return {
    pointsA: points[teamA] ?? 0,
    pointsB: points[teamB] ?? 0,
    goalDiffA: (goals[teamA] ?? 0) - (goals[teamB] ?? 0),
    goalDiffB: (goals[teamB] ?? 0) - (goals[teamA] ?? 0),
    available: true,
  };
}

function compareCards(a, b) {
  if (a.redCards != null && b.redCards != null && a.redCards !== b.redCards) {
    return a.redCards - b.redCards;
  }
  if (a.yellowCards != null && b.yellowCards != null && a.yellowCards !== b.yellowCards) {
    return a.yellowCards - b.yellowCards;
  }
  if (a.basePosition != null && b.basePosition != null && a.basePosition !== b.basePosition) {
    return a.basePosition - b.basePosition;
  }
  return a.teamId.localeCompare(b.teamId);
}

/**
 * Ordena um grupo de entrada com os critérios do Art. 15 do REC 2026:
 * 1) vitórias, 2) saldo de gols, 3) gols pró, 4) confronto direto
 * (somente entre exatamente dois clubes), 5) menos cartões vermelhos,
 * 6) menos cartões amarelos, 7) sorteio.
 *
 * § 2º do Art. 15: se mais de dois clubes terminarem empatados em pontos,
 * o confronto direto não é considerado — nem mesmo para um par que sobre
 * depois de vitórias/saldo/gols pró. Por isso o critério só é habilitado
 * quando o grupo de pontos tem exatamente dois clubes.
 */
export function sortStandings(entries, results = EMPTY_RESULTS) {
  const byPoints = new Map();
  for (const entry of entries) {
    if (!byPoints.has(entry.points)) byPoints.set(entry.points, []);
    byPoints.get(entry.points).push(entry);
  }

  const sorted = [];
  const pointKeys = [...byPoints.keys()].sort((a, b) => b - a);

  for (const points of pointKeys) {
    const initialGroup = [...byPoints.get(points)];
    const allowHeadToHead = initialGroup.length === 2;
    initialGroup.sort(
      (a, b) =>
        b.wins - a.wins ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor ||
        compareCards(a, b),
    );

    let index = 0;
    while (index < initialGroup.length) {
      let end = index + 1;
      while (
        end < initialGroup.length &&
        initialGroup[end].wins === initialGroup[index].wins &&
        initialGroup[end].goalDifference === initialGroup[index].goalDifference &&
        initialGroup[end].goalsFor === initialGroup[index].goalsFor
      ) {
        end += 1;
      }

      const subgroup = initialGroup.slice(index, end);

      if (allowHeadToHead && subgroup.length === 2) {
        const [a, b] = subgroup;
        const h2h = getHeadToHead(a.teamId, b.teamId, results);
        if (h2h.available) {
          if (h2h.pointsA !== h2h.pointsB) {
            subgroup.sort(
              (x, y) =>
                (y.teamId === a.teamId ? h2h.pointsA : h2h.pointsB) -
                (x.teamId === a.teamId ? h2h.pointsA : h2h.pointsB),
            );
          } else if (h2h.goalDiffA !== h2h.goalDiffB) {
            subgroup.sort(
              (x, y) =>
                (y.teamId === a.teamId ? h2h.goalDiffA : h2h.goalDiffB) -
                (x.teamId === a.teamId ? h2h.goalDiffA : h2h.goalDiffB),
            );
          } else {
            subgroup.sort(compareCards);
          }
        } else {
          subgroup.sort(compareCards);
        }
      } else {
        subgroup.sort(compareCards);
      }

      sorted.push(...subgroup);
      index = end;
    }
  }

  return sorted;
}

export function getMaxPoints(entry, results = EMPTY_RESULTS) {
  const match = MATCH_BY_TEAM[entry.teamId];
  if (!match) return entry.points;
  return isResultValid(results[match.id]) ? entry.points : entry.points + 3;
}

export function assignContinentalZones(table, config = DEFAULT_CONFIG) {
  const safeConfig = cloneConfig(config);
  const directCount = Math.min(
    16,
    Math.max(0, Number(safeConfig.libertadoresDirect) || 0),
  );
  const prelimCount = Math.min(
    16 - directCount,
    Math.max(0, Number(safeConfig.libertadoresPrelim) || 0),
  );
  const sudamericanaCount = Math.min(
    16 - directCount - prelimCount,
    Math.max(0, Number(safeConfig.sudamericana) || 0),
  );

  const directIds = new Set(table.slice(0, directCount).map((entry) => entry.teamId));
  const prelimIds = new Set(
    table.slice(directCount, directCount + prelimCount).map((entry) => entry.teamId),
  );
  const libertadoresIds = new Set([...directIds, ...prelimIds]);
  const specialIds = new Set();

  const gremio = table.find((entry) => entry.teamId === 'gremio');
  if (
    safeConfig.gremioCopaBrasil &&
    gremio &&
    gremio.position < 17 &&
    !libertadoresIds.has('gremio')
  ) {
    specialIds.add('gremio');
    libertadoresIds.add('gremio');
  }

  const sudamericanaIds = new Set();
  for (const entry of table) {
    if (sudamericanaIds.size >= sudamericanaCount) break;
    if (entry.position >= 17) continue;
    if (libertadoresIds.has(entry.teamId)) continue;
    sudamericanaIds.add(entry.teamId);
  }

  const relegatedIds = new Set(
    table.filter((entry) => entry.position >= 17).map((entry) => entry.teamId),
  );
  const zoneByTeam = {};

  for (const entry of table) {
    let zone = 'neutro';
    if (directIds.has(entry.teamId)) zone = 'libertadores-grupo';
    else if (prelimIds.has(entry.teamId)) zone = 'libertadores-pre';
    else if (specialIds.has(entry.teamId)) zone = 'libertadores-extra';
    else if (sudamericanaIds.has(entry.teamId)) zone = 'sudamericana';
    if (relegatedIds.has(entry.teamId)) zone = 'rebaixamento';
    if (entry.position === 1) zone = 'champion';
    zoneByTeam[entry.teamId] = zone;
  }

  return {
    directIds,
    prelimIds,
    specialIds,
    libertadoresIds,
    sudamericanaIds,
    relegatedIds,
    zoneByTeam,
    config: {
      ...safeConfig,
      libertadoresDirect: directCount,
      libertadoresPrelim: prelimCount,
      sudamericana: sudamericanaCount,
    },
  };
}

export function buildStandings(results = EMPTY_RESULTS, config = DEFAULT_CONFIG) {
  const entries = INITIAL_STANDINGS.map(cloneBaseEntry);

  for (const match of MATCHES) {
    const result = results[match.id];
    if (!isResultValid(result)) continue;
    const home = entries.find((entry) => entry.teamId === match.homeId);
    const away = entries.find((entry) => entry.teamId === match.awayId);
    applyResultToEntry(home, result, 'home');
    applyResultToEntry(away, result, 'away');
  }

  for (const entry of entries) {
    entry.goalDifference = entry.goalsFor - entry.goalsAgainst;
    entry.efficiency = entry.played > 0 ? (entry.points / (entry.played * 3)) * 100 : 0;
    entry.maxPoints = getMaxPoints(entry, results);
  }

  const sorted = sortStandings(entries, results);
  sorted.forEach((entry, index) => {
    entry.position = index + 1;
    entry.movement = entry.basePosition - entry.position;
  });

  const assignments = assignContinentalZones(sorted, config);
  sorted.forEach((entry) => {
    entry.zone = assignments.zoneByTeam[entry.teamId];
    entry.zoneMeta = ZONE_META[entry.zone];
  });

  const completed = MATCHES.filter((match) => isResultValid(results[match.id])).length;
  return {
    table: sorted,
    assignments,
    config: assignments.config,
    completed,
    remaining: MATCHES.length - completed,
    isFinal: completed === MATCHES.length,
    isPartial: completed > 0 && completed < MATCHES.length,
  };
}

export function getProvisionalEntry(table, teamId) {
  return table.find((entry) => entry.teamId === teamId);
}

export function getTeamMatch(teamId) {
  return MATCH_BY_TEAM[teamId] ?? null;
}

export function getOpponentId(teamId) {
  const match = getTeamMatch(teamId);
  if (!match) return null;
  return match.homeId === teamId ? match.awayId : match.homeId;
}

export function getOutcomeForTeam(match, result, teamId) {
  if (!isResultValid(result)) return null;
  const isHome = match.homeId === teamId;
  const goalsFor = isHome ? result.home : result.away;
  const goalsAgainst = isHome ? result.away : result.home;
  if (goalsFor > goalsAgainst) return 'win';
  if (goalsFor < goalsAgainst) return 'loss';
  return 'draw';
}

export function getResultOutcome(result) {
  if (!isResultValid(result)) return null;
  if (result.home > result.away) return 'home';
  if (result.home < result.away) return 'away';
  return 'draw';
}

export function getMatchResultLabel(match, result) {
  if (!isResultValid(result)) return 'Não simulada';
  if (result.home > result.away) return `Vitória do ${TEAM_BY_ID[match.homeId].name}`;
  if (result.home < result.away) return `Vitória do ${TEAM_BY_ID[match.awayId].name}`;
  return 'Empate';
}

/**
 * Situação matemática do clube no cenário atual.
 * Todas as garantias usam apenas pontos já conquistados e o máximo de pontos
 * possível de cada adversário — nunca probabilidades estimadas.
 */
export function getTeamSituation(entry, table, config = DEFAULT_CONFIG, results = EMPTY_RESULTS) {
  const safeConfig = cloneConfig(config);
  const match = getTeamMatch(entry.teamId);
  const result = match ? results[match.id] : null;
  const played = match ? isResultValid(result) : true;
  const maxPoints = getMaxPoints(entry, results);
  const others = table.filter((item) => item.teamId !== entry.teamId);
  const otherMax = others.length ? Math.max(...others.map((item) => getMaxPoints(item, results))) : 0;

  const leader = table[0];
  const directCount = Math.max(1, Number(safeConfig.libertadoresDirect) || 1);
  const prelimEnd = directCount + Math.max(0, Number(safeConfig.libertadoresPrelim) || 0);
  const outsideDirect = table.slice(directCount);
  const outsidePrelim = table.slice(prelimEnd);
  const bestOutsideDirectMax = outsideDirect.length
    ? Math.max(...outsideDirect.map((item) => getMaxPoints(item, results)))
    : 0;
  const bestOutsidePrelimMax = outsidePrelim.length
    ? Math.max(...outsidePrelim.map((item) => getMaxPoints(item, results)))
    : 0;
  const directCutPoints = table[directCount - 1]?.points ?? 0;
  const prelimCutPoints = table[prelimEnd - 1]?.points ?? 0;

  const sixteenth = table[15];
  const seventeenth = table[16];
  const relegatedConfirmed =
    entry.position >= 17 && sixteenth ? maxPoints < sixteenth.points : false;
  const safeFromRelegation =
    entry.position <= 16 && seventeenth ? entry.points > getMaxPoints(seventeenth, results) : false;

  const championConfirmed = entry.points > otherMax;
  const championPossible = entry.teamId === leader.teamId || maxPoints >= leader.points;

  const directGuaranteed =
    entry.position <= directCount && entry.points > bestOutsideDirectMax;
  const directPossible = entry.position <= directCount || maxPoints >= directCutPoints;
  const prelimGuaranteed =
    entry.position <= prelimEnd && entry.points > bestOutsidePrelimMax;
  const prelimPossible = entry.position <= prelimEnd || maxPoints >= prelimCutPoints;

  const outcomePoints = {
    win: entry.points + 3,
    draw: entry.points + 1,
    loss: entry.points,
  };

  return {
    teamId: entry.teamId,
    position: entry.position,
    points: entry.points,
    maxPoints,
    played,
    match,
    opponentId: match ? (match.homeId === entry.teamId ? match.awayId : match.homeId) : null,
    outcome: match ? getOutcomeForTeam(match, result, entry.teamId) : null,
    outcomePoints,
    championConfirmed,
    championPossible,
    relegatedConfirmed,
    safeFromRelegation,
    directGuaranteed,
    directPossible,
    prelimGuaranteed,
    prelimPossible,
    canStillBeRelegated: entry.position >= 17 ? true : !safeFromRelegation,
  };
}

export function getZoneCounts(table) {
  const counts = Object.fromEntries(ZONE_ORDER.map((zone) => [zone, 0]));
  for (const entry of table) counts[entry.zone] = (counts[entry.zone] ?? 0) + 1;
  return counts;
}

export function nextScore(value, delta) {
  const base = Number.isFinite(Number(value)) ? Number(value) : 0;
  return Math.min(20, Math.max(0, base + delta));
}

export function formatGoalDifference(value) {
  if (value > 0) return `+${value}`;
  return String(value);
}

export function formatPercent(value) {
  return `${value.toFixed(1).replace('.', ',')}%`;
}

export function formatSigned(value) {
  if (value > 0) return `+${value}`;
  return String(value);
}

export function getConfigSummary(config = DEFAULT_CONFIG) {
  const safe = cloneConfig(config);
  return {
    ...safe,
    libertadores: safe.libertadoresDirect + safe.libertadoresPrelim,
    totalContinental: safe.libertadoresDirect + safe.libertadoresPrelim + safe.sudamericana,
  };
}

export function validateConfig(config) {
  const safe = cloneConfig(config);
  const errors = [];
  for (const key of Object.keys(CONFIG_LIMITS)) {
    const raw = Number(safe[key]);
    const limit = CONFIG_LIMITS[key];
    if (!Number.isInteger(raw) || raw < limit.min || raw > limit.max) {
      errors.push(`${key} deve ficar entre ${limit.min} e ${limit.max}.`);
    }
  }
  const total = safe.libertadoresDirect + safe.libertadoresPrelim + safe.sudamericana;
  if (total > 16) errors.push('A soma das vagas continentais não pode ultrapassar 16 clubes.');
  return { valid: errors.length === 0, errors };
}
