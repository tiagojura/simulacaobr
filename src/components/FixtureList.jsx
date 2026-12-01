import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { MATCHES } from '../data/matches';
import { TEAM_BY_ID } from '../data/teams';
import { isResultValid } from '../utils/calculations';
import { useTournament } from '../context/TournamentContext';
import TeamBadge from './TeamBadge';

export default function FixtureList({ matches = MATCHES, showScores = true }) {
  const { results } = useTournament();
  return (
    <div className="fixture-list">
      {matches.map((match) => {
        const home = TEAM_BY_ID[match.homeId];
        const away = TEAM_BY_ID[match.awayId];
        const result = results[match.id];
        const valid = showScores && isResultValid(result);
        return (
          <Link to="/jogos" className="fixture-row" key={match.id}>
            <span className="fixture-row__time">21:30</span>
            <span className="fixture-row__team fixture-row__team--home">
              <span>{home.name}</span>
              <TeamBadge teamId={home.id} size="xs" />
            </span>
            <span className={`fixture-row__score ${valid ? 'is-done' : ''}`}>
              {valid ? `${result.home} × ${result.away}` : '×'}
            </span>
            <span className="fixture-row__team fixture-row__team--away">
              <TeamBadge teamId={away.id} size="xs" />
              <span>{away.name}</span>
            </span>
            <span className="fixture-row__venue">
              <MapPin size={12} aria-hidden="true" />
              {match.venue}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
