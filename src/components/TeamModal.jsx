import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  CircleSlash,
  MapPin,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import { TEAM_BY_ID } from '../data/teams';
import { getTeamSituation, formatGoalDifference } from '../utils/calculations';
import { useTournament } from '../context/TournamentContext';
import Modal from './Modal';
import TeamBadge from './TeamBadge';

function Objective({ label, status, detail }) {
  const icon =
    status === 'confirmed' ? (
      <CheckCircle2 size={16} />
    ) : status === 'out' ? (
      <XCircle size={16} />
    ) : status === 'danger' ? (
      <AlertTriangle size={16} />
    ) : (
      <CircleSlash size={16} />
    );
  const statusLabel =
    status === 'confirmed'
      ? 'Confirmado'
      : status === 'out'
        ? 'Fora do alcance'
        : status === 'danger'
          ? 'Risco'
          : 'Em disputa';
  return (
    <div className={`objective objective--${status}`}>
      <span className="objective__icon">{icon}</span>
      <div>
        <strong>{label}</strong>
        <span>{detail}</span>
      </div>
      <em>{statusLabel}</em>
    </div>
  );
}

export default function TeamModal({ teamId, onClose }) {
  const { standings, results, config, setMatchResult, notify } = useTournament();
  const entry = standings.table.find((item) => item.teamId === teamId);
  if (!entry) return null;
  const team = TEAM_BY_ID[teamId];
  const situation = getTeamSituation(entry, standings.table, config, results);
  const opponent = situation.opponentId ? TEAM_BY_ID[situation.opponentId] : null;
  const match = situation.match;

  const applyOutcome = (kind) => {
    if (!match) return;
    const isHome = match.homeId === teamId;
    let score;
    if (kind === 'win') score = isHome ? { home: 1, away: 0 } : { home: 0, away: 1 };
    if (kind === 'draw') score = { home: 0, away: 0 };
    if (kind === 'loss') score = isHome ? { home: 0, away: 1 } : { home: 1, away: 0 };
    setMatchResult(match.id, score);
    const label =
      kind === 'win' ? 'vitória por 1 a 0' : kind === 'draw' ? 'empate por 0 a 0' : 'derrota por 0 a 1';
    notify(`${team.name}: ${label} simulada.`, 'success');
    onClose();
  };

  const titleDetail = situation.championConfirmed
    ? 'Título matematicamente garantido.'
    : situation.championPossible
      ? `Máximo de ${situation.maxPoints} pontos.`
      : 'Não alcança o líder nos pontos.';
  const directDetail = situation.directGuaranteed
    ? `Top ${config.libertadoresDirect} garantido.`
    : situation.directPossible
      ? `Precisa terminar entre os ${config.libertadoresDirect} primeiros.`
      : 'Não alcança o corte por pontos.';
  const prelimDetail = situation.prelimGuaranteed
    ? `Top ${config.libertadoresDirect + config.libertadoresPrelim} garantido.`
    : situation.prelimPossible
      ? `Precisa entrar no top ${config.libertadoresDirect + config.libertadoresPrelim}.`
      : 'Não alcança o corte por pontos.';
  const stayDetail = situation.safeFromRelegation
    ? 'Permanência garantida.'
    : situation.relegatedConfirmed
      ? 'Rebaixamento confirmado.'
      : `Máximo de ${situation.maxPoints} pontos; 16º tem ${standings.table[15]?.points}.`;

  return (
    <Modal open onClose={onClose} title={`${team.name} — ${entry.position}º lugar`} wide>
      <div className="team-sheet">
        <div className="team-sheet__hero" style={{ '--team-color': team.color }}>
          <TeamBadge teamId={teamId} size="xl" />
          <div>
            <span className="kicker">{entry.zoneMeta?.short}</span>
            <h3>{team.fullName}</h3>
            <p>
              {team.city} · {team.state} · {team.stadium}
            </p>
          </div>
          <div className="team-sheet__points">
            <strong>{entry.points}</strong>
            <span>pontos</span>
            <small>máx. {situation.maxPoints}</small>
          </div>
        </div>

        <div className="team-sheet__stats">
          <div>
            <span>Jogos</span>
            <strong>{entry.played}</strong>
          </div>
          <div>
            <span>V</span>
            <strong>{entry.wins}</strong>
          </div>
          <div>
            <span>E</span>
            <strong>{entry.draws}</strong>
          </div>
          <div>
            <span>D</span>
            <strong>{entry.losses}</strong>
          </div>
          <div>
            <span>GP</span>
            <strong>{entry.goalsFor}</strong>
          </div>
          <div>
            <span>GC</span>
            <strong>{entry.goalsAgainst}</strong>
          </div>
          <div>
            <span>SG</span>
            <strong>{formatGoalDifference(entry.goalDifference)}</strong>
          </div>
          <div>
            <span>Aproveitamento</span>
            <strong>{entry.efficiency.toFixed(1).replace('.', ',')}%</strong>
          </div>
        </div>

        {match && opponent ? (
          <div className="team-sheet__match">
            <div className="team-sheet__match-head">
              <MapPin size={15} aria-hidden="true" />
              <div>
                <strong>
                  {match.homeId === teamId ? 'Em casa' : 'Fora de casa'} contra {opponent.name}
                </strong>
                <span>
                  {match.venue} · {match.city} · 02/12, 21h30
                </span>
              </div>
            </div>
            <div className="team-sheet__actions">
              <button type="button" className="btn btn--sm btn--primary" onClick={() => applyOutcome('win')}>
                <Check size={15} /> Vitória
              </button>
              <button type="button" className="btn btn--sm" onClick={() => applyOutcome('draw')}>
                Empate
              </button>
              <button type="button" className="btn btn--sm" onClick={() => applyOutcome('loss')}>
                Derrota
              </button>
            </div>
            <p className="tiny-note">
              Simulação rápida com placar 1 a 0 (vitória) ou 0 a 0 (empate). Depois ajuste o placar no
              simulador.
            </p>
          </div>
        ) : null}

        <div className="objective-list">
          <Objective label="Título" status={situation.championConfirmed ? 'confirmed' : situation.championPossible ? 'open' : 'out'} detail={titleDetail} />
          <Objective
            label="Libertadores — fase de grupos"
            status={situation.directGuaranteed ? 'confirmed' : situation.directPossible ? 'open' : 'out'}
            detail={directDetail}
          />
          <Objective
            label="Pré-Libertadores"
            status={situation.prelimGuaranteed ? 'confirmed' : situation.prelimPossible ? 'open' : 'out'}
            detail={prelimDetail}
          />
          <Objective
            label="Permanência na Série A"
            status={
              situation.safeFromRelegation
                ? 'confirmed'
                : situation.relegatedConfirmed
                  ? 'out'
                  : 'danger'
            }
            detail={stayDetail}
          />
        </div>

        <div className="team-sheet__footer">
          <span>
            <Sparkles size={14} aria-hidden="true" /> Critérios: Art. 15 do REC 2026.
          </span>
          <Link to={`/cenarios?time=${teamId}`} className="btn btn--sm" onClick={onClose}>
            <Target size={15} /> Abrir calculadora de cenários
          </Link>
        </div>
      </div>
    </Modal>
  );
}
