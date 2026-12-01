import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  Flag,
  Globe2,
  RotateCcw,
  Save,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useTournament } from '../context/TournamentContext';
import { MATCHES } from '../data/matches';
import { TEAMS, TEAM_BY_ID } from '../data/teams';
import {
  formatGoalDifference,
  getTeamSituation,
  isResultValid,
  ZONE_META,
} from '../utils/calculations';
import TeamBadge from '../components/TeamBadge';

function statusOf(kind, situation) {
  if (kind === 'title') {
    return situation.championConfirmed ? 'confirmed' : situation.championPossible ? 'open' : 'out';
  }
  if (kind === 'direct') {
    return situation.directGuaranteed ? 'confirmed' : situation.directPossible ? 'open' : 'out';
  }
  if (kind === 'prelim') {
    return situation.prelimGuaranteed ? 'confirmed' : situation.prelimPossible ? 'open' : 'out';
  }
  if (kind === 'sudamericana') {
    if (situation.championConfirmed || situation.directGuaranteed) return 'confirmed';
    return 'open';
  }
  if (kind === 'stay') {
    return situation.safeFromRelegation ? 'confirmed' : situation.relegatedConfirmed ? 'out' : 'danger';
  }
  return 'open';
}

function ObjectiveStatus({ icon: Icon, label, status, detail }) {
  const map = {
    confirmed: { text: 'Confirmado', className: 'is-confirmed', StatusIcon: CheckCircle2 },
    open: { text: 'Em disputa', className: 'is-open', StatusIcon: CircleHelp },
    danger: { text: 'Risco', className: 'is-danger', StatusIcon: ShieldAlert },
    out: { text: 'Fora do alcance', className: 'is-out', StatusIcon: XCircle },
  };
  const meta = map[status] ?? map.open;
  return (
    <article className={`objective-card ${meta.className}`}>
      <span className="objective-card__icon">
        <Icon size={19} />
      </span>
      <div>
        <span className="objective-card__label">{label}</span>
        <strong>{detail}</strong>
      </div>
      <span className="objective-card__status">
        <meta.StatusIcon size={13} /> {meta.text}
      </span>
    </article>
  );
}

function outcomeOf(result) {
  if (!isResultValid(result)) return null;
  if (result.home > result.away) return 'home';
  if (result.home < result.away) return 'away';
  return 'draw';
}

export default function Scenarios() {
  const {
    standings,
    config,
    results,
    setMatchResult,
    clearResults,
    saveScenario,
    shareScenario,
  } = useTournament();
  const [searchParams, setSearchParams] = useSearchParams();
  const [name, setName] = useState('');
  const { table } = standings;

  const requested = searchParams.get('time');
  const selectedId = TEAM_BY_ID[requested] ? requested : 'gremio';
  const selectedEntry = table.find((entry) => entry.teamId === selectedId);
  const selectedTeam = TEAM_BY_ID[selectedId];
  const selectedSituation = getTeamSituation(selectedEntry, table, config, results);

  const cuts = useMemo(() => {
    const direct = table[config.libertadoresDirect - 1];
    const prelim = table[config.libertadoresDirect + config.libertadoresPrelim - 1];
    const sud = table[config.libertadoresDirect + config.libertadoresPrelim + config.sudamericana - 1];
    const safe = table[15];
    return { direct, prelim, sud, safe };
  }, [config, table]);

  const nearby = useMemo(() => {
    const index = table.findIndex((entry) => entry.teamId === selectedId);
    if (index === -1) return [];
    return table
      .slice(Math.max(0, index - 3), Math.min(20, index + 4))
      .filter((entry) => entry.teamId !== selectedId);
  }, [selectedId, table]);

  const completed = standings.completed;
  const selectedMatch = selectedSituation.match;

  const selectTeam = (teamId) => {
    setSearchParams({ time: teamId }, { replace: true });
  };

  const applyPreset = (kind) => {
    for (const match of MATCHES) {
      if (kind === 'home') setMatchResult(match.id, { home: 1, away: 0 });
      if (kind === 'draw') setMatchResult(match.id, { home: 0, away: 0 });
      if (kind === 'away') setMatchResult(match.id, { home: 0, away: 1 });
    }
  };

  const applyOutcome = (match, kind) => {
    if (kind === 'home') setMatchResult(match.id, { home: 1, away: 0 });
    if (kind === 'draw') setMatchResult(match.id, { home: 0, away: 0 });
    if (kind === 'away') setMatchResult(match.id, { home: 0, away: 1 });
  };

  const handleSave = () => {
    if (saveScenario(name)) setName('');
  };

  const zoneMeta = ZONE_META[selectedEntry.zone];

  return (
    <div className="page">
      <header className="page-header page-header--gold">
        <div>
          <span className="kicker">Calculadora interativa</span>
          <h1>Cenários</h1>
          <p>
            Escolha um clube e monte a rodada jogo a jogo. Os objetivos são recalculados na hora,
            com a mesma tabela e os mesmos critérios do simulador.
          </p>
        </div>
        <div className="header-stat">
          <span>Clube em foco</span>
          <strong>{selectedTeam.abbr}</strong>
          <small>{selectedEntry.position}º lugar · {selectedEntry.points} pts</small>
        </div>
      </header>

      <section className="team-picker panel">
        <div className="team-picker__head">
          <span className="kicker">Selecione o clube</span>
          <span className="team-picker__hint">20 clubes · cenário aplicado em tempo real</span>
        </div>
        <div className="team-picker__grid" role="group" aria-label="Escolher clube">
          {TEAMS.map((team) => (
            <button
              type="button"
              key={team.id}
              className={`team-pill ${team.id === selectedId ? 'is-active' : ''}`}
              onClick={() => selectTeam(team.id)}
              aria-pressed={team.id === selectedId}
              title={team.name}
            >
              <TeamBadge teamId={team.id} size="xs" />
              <span>{team.abbr}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="scenario-focus panel" style={{ '--team-color': selectedTeam.color }}>
        <div className="scenario-focus__team">
          <TeamBadge teamId={selectedId} size="xl" />
          <div>
            <span className="kicker">{zoneMeta?.label}</span>
            <h2>{selectedTeam.name}</h2>
            <p>
              {selectedEntry.points} pts · {selectedEntry.wins}V {selectedEntry.draws}E{' '}
              {selectedEntry.losses}D · SG {formatGoalDifference(selectedEntry.goalDifference)} · máx.{' '}
              {selectedSituation.maxPoints}
            </p>
          </div>
          <div className="scenario-focus__pos">
            <strong>{selectedEntry.position}º</strong>
            <span>
              {selectedEntry.movement > 0
                ? `subiu ${selectedEntry.movement}`
                : selectedEntry.movement < 0
                  ? `caiu ${Math.abs(selectedEntry.movement)}`
                  : 'mesma posição'}
            </span>
          </div>
        </div>

        <div className="scenario-focus__match">
          {selectedMatch ? (
            <>
              <Flag size={15} />
              <span>
                {selectedMatch.homeId === selectedId ? 'Em casa' : 'Fora'} contra{' '}
                <strong>
                  {TEAM_BY_ID[
                    selectedMatch.homeId === selectedId ? selectedMatch.awayId : selectedMatch.homeId
                  ].name}
                </strong>
              </span>
              <span className="scenario-focus__result">
                {isResultValid(results[selectedMatch.id])
                  ? `${results[selectedMatch.id].home} × ${results[selectedMatch.id].away}`
                  : 'a definir'}
              </span>
            </>
          ) : null}
        </div>

        <div className="objective-grid">
          <ObjectiveStatus
            icon={Trophy}
            label="Título"
            status={statusOf('title', selectedSituation)}
            detail={selectedSituation.championConfirmed ? 'Campeão garantido' : `Máximo: ${selectedSituation.maxPoints} pts`}
          />
          <ObjectiveStatus
            icon={Globe2}
            label="Libertadores — grupos"
            status={statusOf('direct', selectedSituation)}
            detail={`Corte atual: ${cuts.direct?.points ?? '—'} pts`}
          />
          <ObjectiveStatus
            icon={Target}
            label="Pré-Libertadores"
            status={statusOf('prelim', selectedSituation)}
            detail={`Corte atual: ${cuts.prelim?.points ?? '—'} pts`}
          />
          <ObjectiveStatus
            icon={Sparkles}
            label="Sul-Americana"
            status={statusOf('sudamericana', selectedSituation)}
            detail={`Corte atual: ${cuts.sud?.points ?? '—'} pts`}
          />
          <ObjectiveStatus
            icon={selectedEntry.position >= 17 ? ShieldAlert : ShieldCheck}
            label="Permanência"
            status={statusOf('stay', selectedSituation)}
            detail={`16º atual: ${cuts.safe?.points ?? '—'} pts`}
          />
        </div>
      </div>

      <div className="scenario-layout">
        <section className="panel scenario-builder">
          <div className="panel__head">
            <div>
              <span className="kicker">Monte a rodada</span>
              <h2>Dez jogos, três caminhos</h2>
            </div>
            <span className={`status-pill ${completed === 10 ? 'status-pill--done' : ''}`}>
              {completed}/10 definidos
            </span>
          </div>

          <div className="preset-row">
            <span>Atalhos:</span>
            <button type="button" className="chip-button" onClick={() => applyPreset('home')}>
              Mandantes vencem
            </button>
            <button type="button" className="chip-button" onClick={() => applyPreset('draw')}>
              Todos empatam
            </button>
            <button type="button" className="chip-button" onClick={() => applyPreset('away')}>
              Visitantes vencem
            </button>
            <button type="button" className="chip-button chip-button--ghost" onClick={clearResults}>
              <RotateCcw size={13} /> Limpar
            </button>
          </div>

          <div className="scenario-matches">
            {MATCHES.map((match, index) => {
              const home = TEAM_BY_ID[match.homeId];
              const away = TEAM_BY_ID[match.awayId];
              const result = results[match.id];
              const outcome = outcomeOf(result);
              const isFocus =
                match.homeId === selectedId || match.awayId === selectedId;
              return (
                <div className={`scenario-match ${isFocus ? 'is-focus' : ''}`} key={match.id}>
                  <span className="scenario-match__index">{String(index + 1).padStart(2, '0')}</span>
                  <div className="scenario-match__team">
                    <TeamBadge teamId={match.homeId} size="xxs" />
                    <span>{home.name}</span>
                  </div>
                  <div className="scenario-match__options" role="group" aria-label={`Resultado de ${home.name} contra ${away.name}`}>
                    <button
                      type="button"
                      className={`scenario-option ${outcome === 'home' ? 'is-active' : ''}`}
                      onClick={() => applyOutcome(match, 'home')}
                      aria-pressed={outcome === 'home'}
                    >
                      1
                    </button>
                    <button
                      type="button"
                      className={`scenario-option ${outcome === 'draw' ? 'is-active' : ''}`}
                      onClick={() => applyOutcome(match, 'draw')}
                      aria-pressed={outcome === 'draw'}
                    >
                      X
                    </button>
                    <button
                      type="button"
                      className={`scenario-option ${outcome === 'away' ? 'is-active' : ''}`}
                      onClick={() => applyOutcome(match, 'away')}
                      aria-pressed={outcome === 'away'}
                    >
                      2
                    </button>
                  </div>
                  <div className="scenario-match__team scenario-match__team--away">
                    <span>{away.name}</span>
                    <TeamBadge teamId={match.awayId} size="xxs" />
                  </div>
                  <span className="scenario-match__score">
                    {isResultValid(result) ? `${result.home}–${result.away}` : '—'}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="tiny-note">
            Os atalhos usam placares 1–0, 0–0 e 0–1. Para placares exatos, abra o{' '}
            <Link to="/simulador">simulador completo</Link>.
          </p>
        </section>

        <aside className="scenario-side">
          <section className="panel panel--tight">
            <h3 className="panel__title">
              <Flag size={16} /> Rivais diretos na tabela
            </h3>
            <div className="rivals-list">
              {nearby.map((entry) => {
                const team = TEAM_BY_ID[entry.teamId];
                const diff = entry.points - selectedEntry.points;
                return (
                  <div className="rival-row" key={entry.teamId}>
                    <span className="rival-row__pos">{entry.position}º</span>
                    <TeamBadge teamId={entry.teamId} size="xxs" />
                    <span className="rival-row__name">{team.name}</span>
                    <span className={`rival-row__diff ${diff > 0 ? 'is-ahead' : diff < 0 ? 'is-behind' : ''}`}>
                      {diff > 0 ? `+${diff}` : diff}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="tiny-note">Diferença de pontos para o clube em foco.</p>
          </section>

          <section className="panel panel--tight">
            <h3 className="panel__title">
              <Target size={16} /> Cortes atuais
            </h3>
            <div className="cut-list">
              <div>
                <span>Libertadores</span>
                <strong>{cuts.direct ? `${cuts.direct.position}º · ${cuts.direct.points} pts` : '—'}</strong>
              </div>
              <div>
                <span>Pré-Libertadores</span>
                <strong>{cuts.prelim ? `${cuts.prelim.position}º · ${cuts.prelim.points} pts` : '—'}</strong>
              </div>
              <div>
                <span>Sul-Americana</span>
                <strong>{cuts.sud ? `${cuts.sud.position}º · ${cuts.sud.points} pts` : '—'}</strong>
              </div>
              <div>
                <span>Permanência</span>
                <strong>{cuts.safe ? `16º · ${cuts.safe.points} pts` : '—'}</strong>
              </div>
            </div>
            <p className="tiny-note">
              Os cortes mudam conforme os placares. Eles não são garantias, apenas a fotografia do
              cenário atual.
            </p>
          </section>

          <section className="panel panel--tight">
            <h3 className="panel__title">
              <Save size={16} /> Guardar cenário
            </h3>
            <form
              className="stack-form"
              onSubmit={(event) => {
                event.preventDefault();
                handleSave();
              }}
            >
              <label htmlFor="scenario-save-name">Nome</label>
              <input
                id="scenario-save-name"
                type="text"
                placeholder="Ex.: Vitória do Grêmio"
                maxLength={60}
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              <button type="submit" className="btn btn--primary btn--sm">
                <Save size={14} /> Salvar
              </button>
            </form>
            <button type="button" className="btn btn--sm btn--block" onClick={() => shareScenario()}>
              <Share2 size={14} /> Compartilhar link
            </button>
          </section>

          <Link to="/em-jogo" className="text-link">
            Ver o que está em jogo para todos <ArrowRight size={15} />
          </Link>
        </aside>
      </div>

      <p className="page-disclaimer">
        Cenários são combinações de resultados, não previsões. A calculadora não usa probabilidades e
        não altera a classificação oficial: tudo acontece apenas neste navegador.
      </p>
    </div>
  );
}
