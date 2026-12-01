import { useState } from 'react';
import { TEAM_BY_ID } from '../data/teams';
import { asset } from '../utils/assets';

export function TeamBadge({ teamId, size = 'md', showName = false, className = '' }) {
  const team = TEAM_BY_ID[teamId];
  const [failed, setFailed] = useState(false);
  if (!team) return null;
  const style = {
    '--badge-color': team.color,
    '--badge-secondary': team.secondary,
  };
  return (
    <span className={`team-badge team-badge--${size} ${className}`} style={style}>
      {!failed ? (
        <img
          src={asset(team.crest)}
          alt={`Escudo do ${team.name}`}
          loading="lazy"
          width="64"
          height="64"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="team-badge__fallback" aria-label={`Escudo do ${team.name}`}>
          {team.abbr}
        </span>
      )}
      {showName ? <span className="team-badge__name">{team.name}</span> : null}
    </span>
  );
}

export default TeamBadge;
