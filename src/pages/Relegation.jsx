import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  CircleHelp,
  Flame,
  ShieldCheck,
  Skull,
  Target,
} from 'lucide-react';
import { useTournament } from '../context/TournamentContext';
import { TEAM_BY_ID } from '../data/teams';
import { formatGoalDifference, getTeamSituation } from '../utils/calculations';
import TeamBadge from '../components/TeamBadge';
import ZoneLegend from '../components/ZoneLegend';

export default function Relegation() {
  const { standings, config, results } = useTournament();
  const { table } = standings;
  const sixteenth = table[15];

  const enriched = useMemo(
    () =>
      table.map((entry) => ({
        entry,
        situation: getTeamSituation(entry, table, config, results),
        team: TEAM_BY_ID[entry.teamId],
      })),
    [config, results, table],
  );

  const confirmed = enriched.filter(({ situation }) => situation.relegatedConfirmed);
  const alive = enriched.filter(
    ({ entry, situation }) => !situation.relegatedConfirmed && (entry.position >= 13 || !situation.safeFromRelegation),
  );
  const currentZ4 = table.slice(-4);
  const safeLine = sixteenth?.points ?? 0;
  const maxSafe = sixteenth ? Math.max(sixteenth.points, 0) + (sixteenth.played < 38 ? 3 : 0) : 0;

  return (
    <div className="page">
      <header className="page-header page-header--danger">
        <div>
          <span className="kicker">Z-4 · Série B em jogo</span>
          <h1>Central do rebaixamento</h1>
          <p>
            Quatro clubes caem. A conta é simples, mas as combinações não: cada vitória muda o
            tamanho da corda. Abaixo, o que é matemático e o que ainda está aberto.
          </p>
        </div>
        <div className="relegation-hero-stat">
          <span>Já confirmados</span>
          <strong>{confirmed.length}</strong>
          <small>{confirmed.map(({ team }) => team.abbr).join(' · ') || 'nenhum'}</small>
        </div>
      </header>

      <ZoneLegend zones={['rebaixamento', 'neutro']} compact />

      <section className="panel panel--danger">
        <div className="panel__head">
          <div>
            <span className="kicker">Se a rodada terminasse agora</span>
            <h2>O Z-4 do momento</h2>
          </div>
          <span className="status-pill">{standings.completed}/10 jogos</span>
        </div>
        <div className="z4-grid">
          {currentZ4.map((entry) => {
            const team = TEAM_BY_ID[entry.teamId];
            const situation = getTeamSituation(entry, table, config, results);
            return (
              <article className="z4-card" key={entry.teamId}>
                <span className="z4-card__pos">{entry.position}º</span>
                <TeamBadge teamId={entry.teamId} size="md" />
                <div className="z4-card__name">
                  <strong>{team.name}</strong>
                  <span>
                    {entry.points} pts · máx. {situation.maxPoints}
                  </span>
                </div>
                <span className={`z4-card__status ${situation.relegatedConfirmed ? 'is-confirmed' : ''}`}>
                  {situation.relegatedConfirmed ? 'Rebaixado' : 'Na zona'}
                </span>
              </article>
            );
          })}
        </div>
        <p className="panel__footnote">
          Esta é a fotografia do cenário atual — não uma projeção de probabilidade. Qualquer placar
          altera o Z-4.
        </p>
      </section>

      <div className="split-grid">
        <section className="panel">
          <div className="panel__head">
            <div>
              <span className="kicker">Matemática fechada</span>
              <h2>Rebaixados confirmados</h2>
            </div>
            <span className="count-badge count-badge--red">{confirmed.length}</span>
          </div>
          {confirmed.length ? (
            <ul className="confirmed-list">
              {confirmed.map(({ entry, team, situation }) => (
                <li key={entry.teamId}>
                  <span className="confirmed-list__icon">
                    <Skull size={17} />
                  </span>
                  <TeamBadge teamId={entry.teamId} size="sm" />
                  <div>
                    <strong>{team.name}</strong>
                    <span>
                      {entry.points} pts · máximo possível {situation.maxPoints} · 16º tem {safeLine}
                    </span>
                  </div>
                  <span className="tag tag--red">Série B</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-state">
              <CircleHelp size={16} /> Nenhum clube está matematicamente rebaixado neste cenário.
            </p>
          )}
          <p className="tiny-note">
            Critério: o clube não alcança mais em pontos o 16º colocado atual, mesmo vencendo a última
            partida.
          </p>
        </section>

        <section className="panel">
          <div className="panel__head">
            <div>
              <span className="kicker">Briga aberta</span>
              <h2>Quem ainda pode cair</h2>
            </div>
            <span className="count-badge">{alive.length}</span>
          </div>
          <div className="alive-list">
            {alive
              .slice()
              .sort((a, b) => b.entry.position - a.entry.position)
              .map(({ entry, team, situation }) => {
                const gap = safeLine - entry.points;
                return (
                  <div className="alive-row" key={entry.teamId}>
                    <span className="alive-row__pos">{entry.position}º</span>
                    <TeamBadge teamId={entry.teamId} size="xs" />
                    <div className="alive-row__name">
                      <strong>{team.name}</strong>
                      <span>
                        {entry.points} pts · máx. {situation.maxPoints}
                      </span>
                    </div>
                    <div className="alive-row__gap">
                      <span>{gap > 0 ? `${gap} atrás` : gap === 0 ? 'empatado' : `${Math.abs(gap)} à frente`}</span>
                      <div className="gap-bar">
                        <span
                          style={{
                            width: `${Math.max(6, Math.min(100, ((entry.points - 38) / 12) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>
                    <span className={`tag ${situation.safeFromRelegation ? 'tag--green' : 'tag--red'}`}>
                      {situation.safeFromRelegation ? 'Seguro' : 'Risco'}
                    </span>
                  </div>
                );
              })}
          </div>
          <p className="tiny-note">
            “Seguro” significa que nem o máximo de pontos do atual 17º alcança o clube. Empates em
            pontos mantêm a decisão nos critérios de desempate.
          </p>
        </section>
      </div>

      <section className="panel">
        <div className="panel__head">
          <div>
            <span className="kicker">Contas da fuga</span>
            <h2>O caminho de cada um</h2>
          </div>
          <Link to="/cenarios" className="text-link">
            Simular combinação <ArrowRight size={15} />
          </Link>
        </div>
        <div className="table-scroll">
          <div className="relegation-table">
            <div className="relegation-table__head">
            <span>Clube</span>
            <span>Pts</span>
            <span>Máx.</span>
            <span>16º</span>
            <span>Distância</span>
            <span>Situação</span>
          </div>
          {enriched
            .filter(({ entry }) => entry.position >= 12)
            .map(({ entry, team, situation }) => {
              const gap = entry.points - safeLine;
              return (
                <div className="relegation-table__row" key={entry.teamId}>
                  <span className="relegation-table__team">
                    <TeamBadge teamId={entry.teamId} size="xxs" />
                    <span>
                      <strong>{team.name}</strong>
                      <small>{entry.position}º · SG {formatGoalDifference(entry.goalDifference)}</small>
                    </span>
                  </span>
                  <strong>{entry.points}</strong>
                  <span>{situation.maxPoints}</span>
                  <span>{safeLine}</span>
                  <span className={gap < 0 ? 'stat-negative' : gap > 0 ? 'stat-positive' : ''}>
                    {gap > 0 ? `+${gap}` : gap}
                  </span>
                  <span>
                    {situation.relegatedConfirmed ? (
                      <span className="tag tag--red">Rebaixado</span>
                    ) : situation.safeFromRelegation ? (
                      <span className="tag tag--green">Garantido</span>
                    ) : (
                      <span className="tag tag--red">Em disputa</span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <p className="panel__footnote">
          A coluna “16º” usa a pontuação do atual 16º colocado; ela também pode mudar com a rodada.
          Máximo = pontos atuais + 3 se o jogo ainda não foi simulado.
        </p>
      </section>

      <div className="notice notice--info">
        <AlertTriangle size={17} />
        <div>
          O 16º atual soma no máximo <strong>{maxSafe} pontos</strong>. Um clube com mais do que isso
          não pode ser alcançado em pontos — mas empates ainda podem levar ao desempate.
        </div>
      </div>

      <div className="page-cta-row">
        <Link to="/simulador" className="btn btn--primary">
          <Flame size={16} /> Simular a rodada final
        </Link>
        <Link to="/em-jogo" className="btn">
          <Target size={16} /> Ver todos os clubes
        </Link>
        <Link to="/sobre" className="btn">
          <ShieldCheck size={16} /> Critérios e fontes
        </Link>
      </div>

      <p className="page-disclaimer">
        <BadgeCheck size={14} /> Confirmado é diferente de provável: não usamos probabilidades
        estimadas. Os selos verdes e vermelhos refletem apenas a matemática dos pontos.
      </p>
    </div>
  );
}
