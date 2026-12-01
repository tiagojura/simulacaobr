import { MapPin, RotateCcw } from 'lucide-react';
import { TEAM_BY_ID } from '../data/teams';
import { getResultOutcome, isResultValid } from '../utils/calculations';
import { useTournament } from '../context/TournamentContext';
import TeamBadge from './TeamBadge';
import ScoreInput from './ScoreInput';

export default function MatchCard({ match, index, dense = false }) {
  const { results, setScore, setMatchResult } = useTournament();
  const result = results[match.id];
  const valid = isResultValid(result);
  const outcome = getResultOutcome(result);
  const home = TEAM_BY_ID[match.homeId];
  const away = TEAM_BY_ID[match.awayId];

  const quick = (kind) => {
    if (kind === 'home') setMatchResult(match.id, { home: 1, away: 0 });
    if (kind === 'draw') setMatchResult(match.id, { home: 0, away: 0 });
    if (kind === 'away') setMatchResult(match.id, { home: 0, away: 1 });
  };

  return (
    <article className={`match-card ${valid ? 'match-card--done' : ''} ${dense ? 'match-card--dense' : ''}`}>
      <header className="match-card__head">
        <span className="match-card__index">Jogo {index + 1}</span>
        <span className="match-card__venue">
          <MapPin size={13} aria-hidden="true" />
          {match.venue} · {match.city}
        </span>
        <span className={`status-pill ${valid ? 'status-pill--done' : ''}`}>
          {valid ? 'Simulado' : 'Aguardando'}
        </span>
      </header>

      <div className="match-card__teams">
        <div className="match-team match-team--home">
          <TeamBadge teamId={home.id} size="lg" />
          <div className="match-team__meta">
            <strong>{home.name}</strong>
            <span>{home.state} · Mandante</span>
          </div>
        </div>

        <div className="match-card__score">
          <ScoreInput
            value={result?.home}
            onChange={(value) => setScore(match.id, 'home', value)}
            label={`do ${home.name}`}
            side="home"
          />
          <span className="score-separator" aria-hidden="true">
            ×
          </span>
          <ScoreInput
            value={result?.away}
            onChange={(value) => setScore(match.id, 'away', value)}
            label={`do ${away.name}`}
            side="away"
          />
        </div>

        <div className="match-team match-team--away">
          <div className="match-team__meta">
            <strong>{away.name}</strong>
            <span>{away.state} · Visitante</span>
          </div>
          <TeamBadge teamId={away.id} size="lg" />
        </div>
      </div>

      <footer className="match-card__foot">
        <div className="quick-outcomes" role="group" aria-label={`Resultado rápido de ${home.name} contra ${away.name}`}>
          <button
            type="button"
            className={`quick-outcome ${outcome === 'home' ? 'is-active' : ''}`}
            onClick={() => quick('home')}
            title={`Vitória do ${home.name}`}
          >
            1
          </button>
          <button
            type="button"
            className={`quick-outcome ${outcome === 'draw' ? 'is-active' : ''}`}
            onClick={() => quick('draw')}
            title="Empate"
          >
            X
          </button>
          <button
            type="button"
            className={`quick-outcome ${outcome === 'away' ? 'is-active' : ''}`}
            onClick={() => quick('away')}
            title={`Vitória do ${away.name}`}
          >
            2
          </button>
        </div>
        <button
          type="button"
          className="text-button"
          onClick={() => setMatchResult(match.id, null)}
          disabled={!valid}
        >
          <RotateCcw size={13} aria-hidden="true" />
          Limpar
        </button>
      </footer>
    </article>
  );
}
