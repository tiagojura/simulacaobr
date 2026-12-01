import { TEAM_BY_ID } from '../data/teams';
import { formatGoalDifference } from '../utils/calculations';
import TeamBadge from './TeamBadge';

export default function CompactTable({ table, onSelectTeam, limit, highlightTeamId }) {
  const rows = limit ? table.slice(0, limit) : table;
  return (
    <div className="compact-table-wrap">
      <table className="compact-table">
        <caption className="sr-only">Classificação compacta</caption>
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">Clube</th>
            <th scope="col">PTS</th>
            <th scope="col">J</th>
            <th scope="col">SG</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((entry) => {
            const team = TEAM_BY_ID[entry.teamId];
            const up = entry.movement > 0;
            const down = entry.movement < 0;
            return (
              <tr
                key={entry.teamId}
                className={`${highlightTeamId === entry.teamId ? 'is-highlighted' : ''} ${
                  entry.position >= 17 ? 'is-bottom' : ''
                }`}
                onClick={() => onSelectTeam?.(entry.teamId)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelectTeam?.(entry.teamId);
                  }
                }}
                tabIndex={onSelectTeam ? 0 : undefined}
                role={onSelectTeam ? 'button' : undefined}
                aria-label={`${entry.position}º ${team.name}. Abrir detalhes`}
              >
                <td>
                  <span className="compact-pos" style={{ '--zone-color': entry.zoneMeta?.color }}>
                    {entry.position}
                  </span>
                </td>
                <td>
                  <div className="compact-team">
                    <TeamBadge teamId={entry.teamId} size="xxs" />
                    <span>{team.name}</span>
                    {up ? <span className="compact-move up">▲</span> : null}
                    {down ? <span className="compact-move down">▼</span> : null}
                  </div>
                </td>
                <td className="stat-strong">{entry.points}</td>
                <td>{entry.played}</td>
                <td className={entry.goalDifference > 0 ? 'stat-positive' : entry.goalDifference < 0 ? 'stat-negative' : ''}>
                  {formatGoalDifference(entry.goalDifference)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
