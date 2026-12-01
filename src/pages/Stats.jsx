import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Flame,
  Goal,
  Percent,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { useTournament } from '../context/TournamentContext';
import { MATCHES } from '../data/matches';
import { TEAM_BY_ID } from '../data/teams';
import {
  formatGoalDifference,
  formatPercent,
  isResultValid,
  ZONE_META,
} from '../utils/calculations';
import {
  GoalDifferenceChart,
  GoalsChart,
  PointsChart,
  ZoneChart,
} from '../components/Charts';
import TeamBadge from '../components/TeamBadge';

export default function Stats() {
  const { standings, results, config } = useTournament();
  const { table } = standings;

  const numbers = useMemo(() => {
    const totalGoals = table.reduce((total, entry) => total + entry.goalsFor, 0);
    const played = MATCHES.filter((match) => isResultValid(results[match.id]));
    const roundGoals = played.reduce((total, match) => {
      const result = results[match.id];
      return total + result.home + result.away;
    }, 0);
    const biggest = played.reduce(
      (best, match) => {
        const result = results[match.id];
        const margin = Math.abs(result.home - result.away);
        if (margin <= best.margin) return best;
        return { match, result, margin };
      },
      { match: null, result: null, margin: -1 },
    );
    const attack = [...table].sort((a, b) => b.goalsFor - a.goalsFor)[0];
    const defense = [...table].sort((a, b) => a.goalsAgainst - b.goalsAgainst)[0];
    const efficiency = [...table].sort((a, b) => b.efficiency - a.efficiency)[0];
    const gd = [...table].sort((a, b) => b.goalDifference - a.goalDifference)[0];
    return { totalGoals, played: played.length, roundGoals, biggest, attack, defense, efficiency, gd };
  }, [results, table]);

  return (
    <div className="page">
      <header className="page-header page-header--blue">
        <div>
          <span className="kicker">Números da temporada + rodada simulada</span>
          <h1>Estatísticas</h1>
          <p>
            Pontos, saldo, gols e aproveitamento dos 20 clubes. Os gráficos incorporam os placares
            simulados e mudam junto com a classificação.
          </p>
        </div>
        <div className="header-stat">
          <span>Gols na temporada</span>
          <strong>{numbers.totalGoals}</strong>
          <small>{numbers.roundGoals} gols na rodada simulada</small>
        </div>
      </header>

      <section className="stat-grid stat-grid--four">
        <article className="stat-card">
          <span className="stat-card__icon stat-card__icon--gold">
            <Trophy size={19} />
          </span>
          <div>
            <span className="stat-card__label">Líder</span>
            <strong>{TEAM_BY_ID[table[0].teamId].name}</strong>
            <small>{table[0].points} pontos</small>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-card__icon stat-card__icon--green">
            <Goal size={19} />
          </span>
          <div>
            <span className="stat-card__label">Melhor ataque</span>
            <strong>{TEAM_BY_ID[numbers.attack.teamId].name}</strong>
            <small>{numbers.attack.goalsFor} gols pró</small>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-card__icon stat-card__icon--blue">
            <Shield size={19} />
          </span>
          <div>
            <span className="stat-card__label">Melhor defesa</span>
            <strong>{TEAM_BY_ID[numbers.defense.teamId].name}</strong>
            <small>{numbers.defense.goalsAgainst} gols contra</small>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-card__icon stat-card__icon--red">
            <TrendingUp size={19} />
          </span>
          <div>
            <span className="stat-card__label">Melhor saldo</span>
            <strong>{TEAM_BY_ID[numbers.gd.teamId].name}</strong>
            <small>{formatGoalDifference(numbers.gd.goalDifference)}</small>
          </div>
        </article>
      </section>

      <div className="charts-grid">
        <section className="panel chart-panel chart-panel--wide">
          <div className="panel__head">
            <div>
              <span className="kicker">Pontos conquistados x teto</span>
              <h2>
                <BarChart3 size={18} /> Pontos e máximo possível
              </h2>
            </div>
          </div>
          <div className="chart-box chart-box--tall">
            <PointsChart table={table} />
          </div>
          <p className="panel__footnote">
            O “máximo” soma 3 pontos quando o jogo do clube ainda não foi simulado. Depois do
            resultado, máximo e atual se encontram.
          </p>
        </section>

        <section className="panel chart-panel">
          <div className="panel__head">
            <div>
              <span className="kicker">Balanço</span>
              <h2>
                <BarChart3 size={18} /> Saldo de gols
              </h2>
            </div>
          </div>
          <div className="chart-box">
            <GoalDifferenceChart table={table} />
          </div>
        </section>

        <section className="panel chart-panel">
          <div className="panel__head">
            <div>
              <span className="kicker">Ataque x defesa</span>
              <h2>
                <BarChart3 size={18} /> Gols pró e contra
              </h2>
            </div>
          </div>
          <div className="chart-box">
            <GoalsChart table={table} />
          </div>
        </section>

        <section className="panel chart-panel">
          <div className="panel__head">
            <div>
              <span className="kicker">Distribuição</span>
              <h2>
                <Target size={18} /> Zonas da tabela
              </h2>
            </div>
          </div>
          <div className="chart-box chart-box--donut">
            <ZoneChart table={table} />
          </div>
        </section>

        <section className="panel chart-panel">
          <div className="panel__head">
            <div>
              <span className="kicker">Destaques</span>
              <h2>
                <Sparkles size={18} /> Leitura rápida
              </h2>
            </div>
          </div>
          <ul className="stats-highlights">
            <li>
              <span>Aproveitamento</span>
              <strong>{TEAM_BY_ID[numbers.efficiency.teamId].name}</strong>
              <em>{formatPercent(numbers.efficiency.efficiency)}</em>
            </li>
            <li>
              <span>Jogos simulados</span>
              <strong>{numbers.played} de 10</strong>
              <em>{numbers.roundGoals} gols</em>
            </li>
            <li>
              <span>Maior diferença na rodada</span>
              <strong>
                {numbers.biggest.match
                  ? `${TEAM_BY_ID[numbers.biggest.match.homeId].abbr} ${numbers.biggest.result.home} × ${
                      numbers.biggest.result.away
                    } ${TEAM_BY_ID[numbers.biggest.match.awayId].abbr}`
                  : 'Ainda sem jogos'}
              </strong>
              <em>{numbers.biggest.margin > 0 ? `${numbers.biggest.margin} gols` : '—'}</em>
            </li>
            <li>
              <span>Clubes na zona da Libertadores</span>
              <strong>
                {table.filter((entry) => ['champion', 'libertadores-grupo', 'libertadores-pre', 'libertadores-extra'].includes(entry.zone)).length}
              </strong>
              <em>configuração atual</em>
            </li>
          </ul>
          <p className="tiny-note">
            Aproveitamento = pontos ÷ (jogos × 3). Não é uma probabilidade.
          </p>
        </section>
      </div>

      <section className="panel">
        <div className="panel__head">
          <div>
            <span className="kicker">Tabela numérica</span>
            <h2>Desempenho por clube</h2>
          </div>
          <span className="status-pill">{config.libertadoresDirect + config.libertadoresPrelim + config.sudamericana} vagas continentais</span>
        </div>
        <div className="stats-table-wrap">
          <div className="stats-table">
            <div className="stats-table__head">
              <span>Clube</span>
              <span>Pts</span>
              <span>J</span>
              <span>GP</span>
              <span>GC</span>
              <span>SG</span>
              <span>Aproveitamento</span>
            </div>
            {table.map((entry) => {
              const team = TEAM_BY_ID[entry.teamId];
              return (
                <div className="stats-table__row" key={entry.teamId}>
                  <span className="stats-table__team">
                    <TeamBadge teamId={entry.teamId} size="xxs" />
                    <span>
                      <strong>{team.name}</strong>
                      <small style={{ color: ZONE_META[entry.zone]?.color }}>{entry.zoneMeta?.short}</small>
                    </span>
                  </span>
                  <strong>{entry.points}</strong>
                  <span>{entry.played}</span>
                  <span>{entry.goalsFor}</span>
                  <span>{entry.goalsAgainst}</span>
                  <span className={entry.goalDifference > 0 ? 'stat-positive' : entry.goalDifference < 0 ? 'stat-negative' : ''}>
                    {formatGoalDifference(entry.goalDifference)}
                  </span>
                  <span className="efficiency-cell">
                    <span className="efficiency-bar">
                      <span style={{ width: `${Math.min(100, entry.efficiency)}%` }} />
                    </span>
                    <em>{formatPercent(entry.efficiency)}</em>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="page-cta-row">
        <Link to="/simulador" className="btn btn--primary">
          <Flame size={16} /> Mudar os placares
        </Link>
        <Link to="/classificacao" className="btn">
          <Percent size={16} /> Voltar à classificação
        </Link>
      </div>
    </div>
  );
}
