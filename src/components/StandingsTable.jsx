import { ArrowDown, ArrowUp, Crown, Minus } from 'lucide-react';
import { TEAM_BY_ID } from '../data/teams';
import { formatGoalDifference, ZONE_META } from '../utils/calculations';
import TeamBadge from './TeamBadge';

function Movement({ value }) {
  if (value > 0) {
    return (
      <span className="movement movement--up" title={`Subiu ${value} posição(ões)`}>
        <ArrowUp size={13} aria-hidden="true" />
        {value}
      </span>
    );
  }
  if (value < 0) {
    return (
      <span className="movement movement--down" title={`Caiu ${Math.abs(value)} posição(ões)`}>
        <ArrowDown size={13} aria-hidden="true" />
        {Math.abs(value)}
      </span>
    );
  }
  return (
    <span className="movement movement--flat" title="Manteve a posição">
      <Minus size={12} aria-hidden="true" />
    </span>
  );
}

export default function StandingsTable({ table, onSelectTeam, detailed = true, highlightTeamId }) {
  return (
    <div className="table-wrap">
      <table className={`standings-table ${detailed ? '' : 'standings-table--compact'}`}>
        <caption className="sr-only">
          Classificação do Campeonato Brasileiro Série A 2026 com os placares simulados
        </caption>
        <thead>
          <tr>
            <th scope="col" className="col-pos">
              #
            </th>
            <th scope="col" className="col-team">
              Clube
            </th>
            <th scope="col" title="Pontos">
              PTS
            </th>
            <th scope="col" title="Jogos">
              J
            </th>
            <th scope="col" className="col-optional" title="Vitórias">
              V
            </th>
            <th scope="col" className="col-optional" title="Empates">
              E
            </th>
            <th scope="col" className="col-optional" title="Derrotas">
              D
            </th>
            <th scope="col" className="col-optional" title="Gols pró">
              GP
            </th>
            <th scope="col" className="col-optional" title="Gols contra">
              GC
            </th>
            <th scope="col" title="Saldo de gols">
              SG
            </th>
            <th scope="col" className="col-optional" title="Máximo de pontos possível">
              Máx
            </th>
            <th scope="col" className="col-move" title="Movimentação em relação à 37ª rodada">
              ±
            </th>
          </tr>
        </thead>
        <tbody>
          {table.map((entry) => {
            const team = TEAM_BY_ID[entry.teamId];
            const zone = ZONE_META[entry.zone];
            return (
              <tr
                key={entry.teamId}
                className={`${entry.position <= 4 ? 'is-top' : ''} ${
                  entry.position >= 17 ? 'is-bottom' : ''
                } ${highlightTeamId === entry.teamId ? 'is-highlighted' : ''}`}
                style={{ '--zone-color': zone?.color ?? '#8b9a93' }}
                onClick={() => onSelectTeam?.(entry.teamId)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelectTeam?.(entry.teamId);
                  }
                }}
                tabIndex={onSelectTeam ? 0 : undefined}
                role={onSelectTeam ? 'button' : undefined}
                aria-label={`${entry.position}º ${team.name}, ${entry.points} pontos. Abrir detalhes.`}
              >
                <td className="col-pos">
                  <span className="pos-badge">
                    {entry.position === 1 ? <Crown size={13} aria-hidden="true" /> : null}
                    {entry.position}
                  </span>
                </td>
                <td className="col-team">
                  <div className="table-team">
                    <TeamBadge teamId={entry.teamId} size="xs" />
                    <div>
                      <strong>{team.name}</strong>
                      <span className="table-team__sub">
                        <span
                          className="zone-dot"
                          style={{ background: zone?.color }}
                          aria-hidden="true"
                        />
                        {zone?.short}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="stat-strong">{entry.points}</td>
                <td>{entry.played}</td>
                <td className="col-optional">{entry.wins}</td>
                <td className="col-optional">{entry.draws}</td>
                <td className="col-optional">{entry.losses}</td>
                <td className="col-optional">{entry.goalsFor}</td>
                <td className="col-optional">{entry.goalsAgainst}</td>
                <td
                  className={
                    entry.goalDifference > 0
                      ? 'stat-positive'
                      : entry.goalDifference < 0
                        ? 'stat-negative'
                        : ''
                  }
                >
                  {formatGoalDifference(entry.goalDifference)}
                </td>
                <td className="col-optional stat-muted">{entry.maxPoints}</td>
                <td className="col-move">
                  <Movement value={entry.movement} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
