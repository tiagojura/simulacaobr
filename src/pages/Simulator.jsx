import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  ChevronRight,
  Clock3,
  History,
  Play,
  RotateCcw,
  Save,
  Settings2,
  Share2,
  Shuffle,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
  Zap,
} from 'lucide-react';
import { useTournament } from '../context/TournamentContext';
import { MATCHES } from '../data/matches';
import { TEAM_BY_ID } from '../data/teams';
import MatchCard from '../components/MatchCard';
import CompactTable from '../components/CompactTable';
import TeamModal from '../components/TeamModal';

function formatWhen(iso) {
  try {
    return new Date(iso).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function Simulator() {
  const {
    standings,
    results,
    config,
    simulateAll,
    randomize,
    clearResults,
    restoreOriginal,
    shareScenario,
    saveScenario,
    savedScenarios,
    deleteScenario,
    loadScenario,
    recordCurrent,
    history,
    restoreHistory,
    clearHistory,
  } = useTournament();
  const [name, setName] = useState('');
  const [selected, setSelected] = useState(null);
  const { table } = standings;
  const champion = table[0];
  const z4 = table.slice(-4);
  const goals = MATCHES.reduce((total, match) => {
    const result = results[match.id];
    return result ? total + result.home + result.away : total;
  }, 0);

  const handleSave = () => {
    if (saveScenario(name)) setName('');
  };

  const handleRestoreOriginal = () => {
    if (window.confirm('Voltar à tabela oficial de 37 rodadas e ao regulamento padrão?')) {
      restoreOriginal();
    }
  };

  return (
    <div className="page">
      <header className="page-header page-header--compact">
        <div>
          <span className="kicker">Mesa de controle</span>
          <h1>Simulador</h1>
          <p>
            Edite os dez jogos e acompanhe a tabela em tempo real. Tudo fica salvo neste navegador;
            cenários podem ser compartilhados por link.
          </p>
        </div>
        <div className="page-header__actions">
          <button type="button" className="btn btn--primary" onClick={simulateAll}>
            <Play size={16} /> Simular pendentes
          </button>
          <button type="button" className="btn" onClick={randomize}>
            <Shuffle size={16} /> Aleatório
          </button>
        </div>
      </header>

      <section className="sim-statusbar">
        <div>
          <span className="live-dot" />
          <strong>{standings.completed}</strong> de 10 jogos simulados
        </div>
        <div>
          <Trophy size={14} /> Líder: <strong>{TEAM_BY_ID[champion.teamId].name}</strong> ({champion.points} pts)
        </div>
        <div>
          <Zap size={14} /> {goals} gols na rodada
        </div>
        <div className={standings.isPartial ? 'is-warning' : ''}>
          {standings.isPartial ? 'Tabela parcial' : standings.isFinal ? 'Tabela final' : 'Antes da rodada'}
        </div>
      </section>

      <div className="sim-grid">
        <div className="sim-main">
          <div className="sim-toolbar">
            <div className="sim-toolbar__group">
              <button type="button" className="btn btn--sm" onClick={clearResults}>
                <Trash2 size={15} /> Limpar
              </button>
              <button type="button" className="btn btn--sm" onClick={handleRestoreOriginal}>
                <RotateCcw size={15} /> Restaurar original
              </button>
              <button type="button" className="btn btn--sm" onClick={() => recordCurrent('Registro manual do cenário atual')}>
                <History size={15} /> Registrar no histórico
              </button>
              <button type="button" className="btn btn--sm" onClick={() => shareScenario()}>
                <Share2 size={15} /> Compartilhar
              </button>
            </div>
          </div>

          <div className="sim-matches">
            {MATCHES.map((match, index) => (
              <MatchCard key={match.id} match={match} index={index} dense />
            ))}
          </div>
        </div>

        <aside className="sim-side">
          <section className="panel panel--tight sim-live">
            <div className="panel__head panel__head--tight">
              <div>
                <span className="kicker">Ao vivo</span>
                <h2>Classificação</h2>
              </div>
              <Link to="/classificacao" className="icon-link" aria-label="Abrir classificação completa">
                <ChevronRight size={17} />
              </Link>
            </div>
            <CompactTable table={table} onSelectTeam={setSelected} />
            <div className="sim-live__foot">
              <span>
                <span className="zone-dot" style={{ background: '#ff4d61' }} /> Z-4:{' '}
                {z4.map((entry) => TEAM_BY_ID[entry.teamId].abbr).join(', ')}
              </span>
              <span>Clique no clube para ver a situação</span>
            </div>
          </section>

          <section className="panel panel--tight">
            <h3 className="panel__title">
              <Save size={16} /> Salvar cenário
            </h3>
            <form
              className="stack-form"
              onSubmit={(event) => {
                event.preventDefault();
                handleSave();
              }}
            >
              <label htmlFor="sim-scenario-name">Nome do cenário</label>
              <input
                id="sim-scenario-name"
                type="text"
                placeholder="Ex.: Rodada dos mandantes"
                maxLength={60}
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              <button type="submit" className="btn btn--primary btn--sm">
                <Bookmark size={15} /> Salvar neste navegador
              </button>
            </form>
            <p className="tiny-note">Até 20 cenários salvos. Nada é enviado para servidores.</p>
          </section>

          <section className="panel panel--tight">
            <h3 className="panel__title">
              <Settings2 size={16} /> Regulamento
            </h3>
            <p className="tiny-note">
              Top {config.libertadoresDirect} direto, {config.libertadoresPrelim} pré-Libertadores,{' '}
              {config.sudamericana} Sul-Americana
              {config.gremioCopaBrasil ? ' + vaga extra do Grêmio' : ''}.
            </p>
            <Link to="/continental" className="text-link">
              Ajustar vagas <ChevronRight size={15} />
            </Link>
          </section>
        </aside>
      </div>

      <section className="library-grid">
        <div className="panel">
          <div className="panel__head">
            <div>
              <span className="kicker">Biblioteca local</span>
              <h2>Cenários salvos</h2>
            </div>
            <span className="count-badge">{savedScenarios.length}</span>
          </div>
          {savedScenarios.length ? (
            <ul className="scenario-list">
              {savedScenarios.map((scenario) => (
                <li key={scenario.id}>
                  <div>
                    <strong>{scenario.name}</strong>
                    <span>
                      <Clock3 size={12} /> {formatWhen(scenario.createdAt)} ·{' '}
                      {Object.values(scenario.results).filter(Boolean).length}/10 jogos
                    </span>
                  </div>
                  <div className="scenario-list__actions">
                    <button
                      type="button"
                      className="btn btn--sm"
                      onClick={() => loadScenario(scenario.id)}
                      title="Carregar cenário"
                    >
                      <Upload size={14} /> Carregar
                    </button>
                    <button
                      type="button"
                      className="icon-button icon-button--sm"
                      onClick={() => deleteScenario(scenario.id)}
                      aria-label={`Apagar cenário ${scenario.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-state">
              <Sparkles size={16} /> Nenhum cenário salvo. Monte uma rodada e dê um nome a ela.
            </p>
          )}
        </div>

        <div className="panel">
          <div className="panel__head">
            <div>
              <span className="kicker">Linha do tempo</span>
              <h2>Histórico</h2>
            </div>
            <button type="button" className="text-button" onClick={clearHistory} disabled={!history.length}>
              <Trash2 size={14} /> Limpar
            </button>
          </div>
          {history.length ? (
            <ul className="history-list">
              {history.slice(0, 8).map((entry) => (
                <li key={entry.id}>
                  <div>
                    <strong>{entry.label}</strong>
                    <span>{formatWhen(entry.at)}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn--sm"
                    onClick={() => restoreHistory(entry.id)}
                  >
                    <RotateCcw size={14} /> Restaurar
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-state">
              <History size={16} /> O histórico registra simulações, limpezas e cenários carregados.
            </p>
          )}
          {history.length > 8 ? (
            <p className="tiny-note">Mostrando os 8 registros mais recentes de {history.length}.</p>
          ) : null}
        </div>
      </section>

      <p className="page-disclaimer">
        O sorteio usa placares uniformes de 0 a 4 para cada equipe — não há probabilidades esportivas
        estimadas. Situações “confirmadas” são apenas matemáticas.
      </p>

      {selected ? <TeamModal teamId={selected} onClose={() => setSelected(null)} /> : null}
    </div>
  );
}
