import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Flame,
  Info,
  Play,
  RotateCcw,
  Save,
  Share2,
  Shuffle,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useTournament } from '../context/TournamentContext';
import { MATCHES } from '../data/matches';
import { TEAM_BY_ID } from '../data/teams';
import { isResultValid } from '../utils/calculations';
import MatchCard from '../components/MatchCard';

export default function Matches() {
  const {
    standings,
    results,
    simulateAll,
    randomize,
    clearResults,
    restoreOriginal,
    saveScenario,
    shareScenario,
  } = useTournament();
  const [name, setName] = useState('');

  const summary = useMemo(() => {
    const played = MATCHES.filter((match) => isResultValid(results[match.id]));
    const goals = played.reduce((total, match) => {
      const result = results[match.id];
      return total + result.home + result.away;
    }, 0);
    let biggest = null;
    for (const match of played) {
      const result = results[match.id];
      const margin = Math.abs(result.home - result.away);
      if (!biggest || margin > biggest.margin) {
        biggest = { match, result, margin };
      }
    }
    return {
      played: played.length,
      goals,
      average: played.length ? goals / played.length : 0,
      biggest,
    };
  }, [results]);

  const movers = useMemo(
    () =>
      standings.table
        .filter((entry) => entry.movement !== 0)
        .sort((a, b) => Math.abs(b.movement) - Math.abs(a.movement))
        .slice(0, 6),
    [standings.table],
  );

  const handleRestore = () => {
    if (
      window.confirm(
        'Restaurar o estado original apaga todos os placares e volta à tabela oficial de 37 rodadas. Continuar?',
      )
    ) {
      restoreOriginal();
    }
  };

  const handleSave = () => {
    if (saveScenario(name)) setName('');
  };

  return (
    <div className="page">
      <header className="page-header page-header--compact">
        <div>
          <span className="kicker">Quarta-feira · 02/12/2026 · 21h30</span>
          <h1>Jogos da rodada</h1>
          <p>
            Dez partidas simultâneas. Digite os placares ou use os atalhos 1 · X · 2. A tabela é
            recalculada a cada alteração.
          </p>
        </div>
        <div className="page-header__actions">
          <button type="button" className="btn btn--primary" onClick={simulateAll}>
            <Play size={16} /> Simular jogos pendentes
          </button>
          <button type="button" className="btn" onClick={randomize}>
            <Shuffle size={16} /> Modo aleatório
          </button>
        </div>
      </header>

      <section className="toolbar panel">
        <div className="toolbar__group">
          <button type="button" className="btn btn--sm" onClick={clearResults}>
            <Trash2 size={15} /> Limpar placares
          </button>
          <button type="button" className="btn btn--sm" onClick={handleRestore}>
            <RotateCcw size={15} /> Restaurar original
          </button>
          <button type="button" className="btn btn--sm" onClick={() => shareScenario()}>
            <Share2 size={15} /> Compartilhar cenário
          </button>
        </div>
        <form
          className="toolbar__save"
          onSubmit={(event) => {
            event.preventDefault();
            handleSave();
          }}
        >
          <label htmlFor="scenario-name" className="sr-only">
            Nome do cenário
          </label>
          <input
            id="scenario-name"
            type="text"
            placeholder="Nome do cenário"
            maxLength={60}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <button type="submit" className="btn btn--sm">
            <Save size={15} /> Salvar
          </button>
        </form>
      </section>

      <section className="round-summary" aria-label="Resumo dos jogos simulados">
        <div className="round-summary__item">
          <span>Jogos simulados</span>
          <strong>{summary.played}/10</strong>
        </div>
        <div className="round-summary__item">
          <span>Gols na rodada</span>
          <strong>{summary.goals}</strong>
        </div>
        <div className="round-summary__item">
          <span>Média por jogo simulado</span>
          <strong>{summary.played ? summary.average.toFixed(2).replace('.', ',') : '—'}</strong>
        </div>
        <div className="round-summary__item">
          <span>Maior diferença</span>
          <strong>
            {summary.biggest
              ? `${TEAM_BY_ID[summary.biggest.match.homeId].abbr} ${
                  summary.biggest.result.home
                } × ${summary.biggest.result.away} ${TEAM_BY_ID[summary.biggest.match.awayId].abbr}`
              : '—'}
          </strong>
        </div>
      </section>

      {standings.isPartial ? (
        <div className="notice notice--warning">
          <AlertTriangle size={17} />
          <div>
            <strong>Rodada incompleta.</strong> A classificação exibida é parcial e será alterada até
            o último placar. Faltam {standings.remaining} jogos.
          </div>
        </div>
      ) : null}

      {standings.isFinal ? (
        <div className="notice notice--success">
          <CheckCircle2 size={17} />
          <div>
            <strong>Rodada completa.</strong> A tabela abaixo representa o desfecho final simulado.
            Salve ou compartilhe o cenário para guardar.
          </div>
        </div>
      ) : null}

      {standings.completed === 0 ? (
        <div className="notice notice--info">
          <Info size={17} />
          <div>
            <strong>Nenhum jogo simulado ainda.</strong> A tabela de referência é a oficial após a
            37ª rodada. Preencha os placares ou use “Simular jogos pendentes”.
          </div>
        </div>
      ) : null}

      <div className="matches-grid">
        {MATCHES.map((match, index) => (
          <MatchCard key={match.id} match={match} index={index} />
        ))}
      </div>

      <section className="panel movers-panel">
        <div className="panel__head">
          <div>
            <span className="kicker">Impacto imediato</span>
            <h2>Quem mais se moveu</h2>
          </div>
          <Link to="/classificacao" className="text-link">
            Ver tabela completa
          </Link>
        </div>
        {movers.length ? (
          <div className="movers-list">
            {movers.map((entry) => {
              const team = TEAM_BY_ID[entry.teamId];
              const up = entry.movement > 0;
              return (
                <div className="mover" key={entry.teamId}>
                  <span className={`mover__arrow ${up ? 'is-up' : 'is-down'}`}>
                    {up ? <TrendingUp size={17} /> : <TrendingDown size={17} />}
                  </span>
                  <div>
                    <strong>{team.name}</strong>
                    <span>
                      {entry.position}º lugar · {entry.points} pts
                    </span>
                  </div>
                  <em className={up ? 'stat-positive' : 'stat-negative'}>
                    {up ? '+' : ''}
                    {entry.movement} posição(ões)
                  </em>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="empty-state">
            <Sparkles size={16} /> Nenhuma posição mudou ainda. Simule um placar para ver o impacto.
          </p>
        )}
        <div className="movers-panel__foot">
          <Flame size={15} />
          A movimentação é medida em relação à posição da 37ª rodada.
        </div>
      </section>
    </div>
  );
}
