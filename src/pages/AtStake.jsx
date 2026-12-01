import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  CircleHelp,
  Flame,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { useTournament } from '../context/TournamentContext';
import { TEAM_BY_ID } from '../data/teams';
import {
  formatGoalDifference,
  getTeamSituation,
  ZONE_META,
} from '../utils/calculations';
import TeamBadge from '../components/TeamBadge';
import TeamModal from '../components/TeamModal';

const FILTERS = [
  { id: 'all', label: 'Todos os 20' },
  { id: 'title', label: 'Título' },
  { id: 'libertadores', label: 'Libertadores' },
  { id: 'sudamericana', label: 'Sul-Americana' },
  { id: 'z4', label: 'Risco de Z-4' },
];

const LIBERTADORES_ZONES = ['champion', 'libertadores-grupo', 'libertadores-pre', 'libertadores-extra'];

function statusTags(entry, situation) {
  const tags = [];
  if (situation.championConfirmed) tags.push({ label: 'Campeão confirmado', tone: 'gold' });
  else if (situation.championPossible) tags.push({ label: 'Título possível', tone: 'gold' });
  if (situation.directGuaranteed) tags.push({ label: 'Libertadores garantida', tone: 'green' });
  else if (situation.directPossible) tags.push({ label: 'Libertadores possível', tone: 'green' });
  if (situation.prelimGuaranteed && !situation.directGuaranteed)
    tags.push({ label: 'Pré-Libertadores garantida', tone: 'green' });
  if (situation.relegatedConfirmed) tags.push({ label: 'Rebaixado', tone: 'red' });
  else if (situation.safeFromRelegation) tags.push({ label: 'Permanência garantida', tone: 'blue' });
  else if (entry.position >= 17) tags.push({ label: 'Zona de rebaixamento', tone: 'red' });
  if (entry.zone === 'sudamericana') tags.push({ label: 'Zona de Sul-Americana', tone: 'blue' });
  if (!tags.length) tags.push({ label: 'Meio de tabela', tone: 'neutral' });
  return tags.slice(0, 3);
}

function headline(entry, situation, table) {
  if (situation.championConfirmed) return 'Título matematicamente garantido.';
  if (situation.relegatedConfirmed) return 'Rebaixamento já confirmado.';
  if (situation.directGuaranteed) return `Vaga na Libertadores garantida entre os ${table.slice(0, 5).length} primeiros.`;
  if (entry.position >= 17) {
    const sixteenth = table[15];
    const gap = sixteenth ? sixteenth.points - entry.points : 0;
    return gap > 0
      ? `Está no Z-4, ${gap} ponto(s) atrás do 16º. Só a vitória mantém a esperança.`
      : 'Está no Z-4 empatado em pontos com o 16º. O desempate decide.';
  }
  if (situation.directPossible) return 'Ainda pode terminar em zona de Libertadores.';
  if (entry.zone === 'sudamericana') return 'Hoje ocupa vaga na Sul-Americana.';
  return 'Pode melhorar a posição, mas a vaga continental não depende só de si.';
}

export default function AtStake() {
  const { standings, config, results } = useTournament();
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const { table } = standings;

  const enriched = useMemo(
    () =>
      table.map((entry) => ({
        entry,
        situation: getTeamSituation(entry, table, config, results),
        team: TEAM_BY_ID[entry.teamId],
      })),
    [config, results, table],
  );

  const filtered = enriched.filter(({ entry, situation }) => {
    if (filter === 'all') return true;
    if (filter === 'title') return situation.championPossible;
    if (filter === 'libertadores')
      return situation.directPossible || situation.prelimPossible || LIBERTADORES_ZONES.includes(entry.zone);
    if (filter === 'sudamericana') return entry.zone === 'sudamericana';
    if (filter === 'z4') return situation.canStillBeRelegated || situation.relegatedConfirmed;
    return true;
  });

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <span className="kicker">Clube por clube</span>
          <h1>O que está em jogo</h1>
          <p>
            A situação de cada um dos 20 clubes na última rodada. Os selos distinguem o que já está
            garantido matematicamente do que ainda depende de combinações de resultados.
          </p>
        </div>
        <div className="legend-pills">
          <span className="legend-pill legend-pill--confirmed">
            <BadgeCheck size={14} /> Confirmado
          </span>
          <span className="legend-pill legend-pill--open">
            <CircleHelp size={14} /> Em disputa
          </span>
          <span className="legend-pill legend-pill--danger">
            <ShieldAlert size={14} /> Risco
          </span>
        </div>
      </header>

      <nav className="filter-tabs" aria-label="Filtrar clubes por objetivo">
        {FILTERS.map((item) => (
          <button
            type="button"
            key={item.id}
            className={`filter-tab ${filter === item.id ? 'is-active' : ''}`}
            onClick={() => setFilter(item.id)}
            aria-pressed={filter === item.id}
          >
            {item.label}
            <span className="filter-tab__count">
              {item.id === 'all'
                ? enriched.length
                : enriched.filter(({ entry, situation }) => {
                    if (item.id === 'title') return situation.championPossible;
                    if (item.id === 'libertadores')
                      return (
                        situation.directPossible ||
                        situation.prelimPossible ||
                        LIBERTADORES_ZONES.includes(entry.zone)
                      );
                    if (item.id === 'sudamericana') return entry.zone === 'sudamericana';
                    if (item.id === 'z4')
                      return situation.canStillBeRelegated || situation.relegatedConfirmed;
                    return false;
                  }).length}
            </span>
          </button>
        ))}
      </nav>

      <div className="atstake-grid">
        {filtered.map(({ entry, situation, team }) => {
          const tags = statusTags(entry, situation);
          const opponent = situation.opponentId ? TEAM_BY_ID[situation.opponentId] : null;
          const match = situation.match;
          return (
            <article
              className={`atstake-card ${entry.position >= 17 ? 'atstake-card--danger' : ''}`}
              key={entry.teamId}
              style={{ '--team-color': team.color }}
            >
              <div className="atstake-card__head">
                <span className="atstake-card__pos">{entry.position}º</span>
                <TeamBadge teamId={entry.teamId} size="lg" />
                <div className="atstake-card__title">
                  <h2>{team.name}</h2>
                  <span>
                    {entry.points} pts · SG {formatGoalDifference(entry.goalDifference)} · máx.{' '}
                    {situation.maxPoints}
                  </span>
                </div>
                <span
                  className="zone-chip"
                  style={{ '--chip-color': ZONE_META[entry.zone]?.color }}
                >
                  {ZONE_META[entry.zone]?.short}
                </span>
              </div>

              <div className="atstake-card__tags">
                {tags.map((tag) => (
                  <span className={`tag tag--${tag.tone}`} key={tag.label}>
                    {tag.label}
                  </span>
                ))}
              </div>

              <p className="atstake-card__text">{headline(entry, situation, table)}</p>

              {match && opponent ? (
                <div className="atstake-card__match">
                  <MapPin size={14} aria-hidden="true" />
                  <span>
                    {match.homeId === entry.teamId ? 'Em casa' : 'Fora'} contra{' '}
                    <strong>{opponent.name}</strong>
                  </span>
                  <span className="atstake-card__venue">{match.venue}</span>
                </div>
              ) : null}

              <div className="atstake-card__points">
                <div>
                  <span>Vitória</span>
                  <strong>{situation.outcomePoints.win}</strong>
                </div>
                <div>
                  <span>Empate</span>
                  <strong>{situation.outcomePoints.draw}</strong>
                </div>
                <div>
                  <span>Derrota</span>
                  <strong>{situation.outcomePoints.loss}</strong>
                </div>
              </div>

              <div className="atstake-card__foot">
                <span className="atstake-card__objective">
                  {entry.position >= 17 ? <ShieldAlert size={14} /> : <Target size={14} />}
                  {entry.zoneMeta?.label}
                </span>
                <button type="button" className="text-button" onClick={() => setSelected(entry.teamId)}>
                  Analisar <ArrowRight size={14} />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {!filtered.length ? (
        <p className="empty-state">
          <Sparkles size={16} /> Nenhum clube se encaixa neste filtro com os placares atuais.
        </p>
      ) : null}

      <section className="panel atstake-help">
        <div className="panel__head">
          <div>
            <span className="kicker">Como ler</span>
            <h2>Confirmado x provisório</h2>
          </div>
          <Link to="/sobre" className="text-link">
            Metodologia completa
          </Link>
        </div>
        <div className="help-grid">
          <div>
            <h3>
              <BadgeCheck size={17} /> Confirmado
            </h3>
            <p>
              Só aparece quando a matemática não permite outra conclusão: pontos insuficientes para
              alcançar o clube à frente ou vantagem inalcançável para os perseguidores.
            </p>
          </div>
          <div>
            <h3>
              <CircleHelp size={17} /> Em disputa
            </h3>
            <p>
              O clube ainda depende de resultados — dele ou de terceiros. Não há percentual de
              probabilidade: mostramos possibilidades, não apostas.
            </p>
          </div>
          <div>
            <h3>
              <ShieldCheck size={17} /> Objetivo
            </h3>
            <p>
              As vagas continentais seguem o modelo configurável em “Continental”. A vaga extra do
              Grêmio é tratada separadamente e só vale se o clube não estiver rebaixado.
            </p>
          </div>
        </div>
      </section>

      <div className="page-cta-row">
        <Link to="/cenarios" className="btn btn--primary">
          <Flame size={16} /> Montar um cenário para um clube
        </Link>
        <Link to="/rebaixamento" className="btn">
          <Trophy size={16} /> Central do rebaixamento
        </Link>
      </div>

      {selected ? <TeamModal teamId={selected} onClose={() => setSelected(null)} /> : null}
    </div>
  );
}
