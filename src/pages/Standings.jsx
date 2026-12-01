import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownToLine,
  ChevronRight,
  ListOrdered,
  Play,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { useTournament } from '../context/TournamentContext';
import { getZoneCounts, ZONE_META, ZONE_ORDER } from '../utils/calculations';
import { TEAM_BY_ID } from '../data/teams';
import StandingsTable from '../components/StandingsTable';
import ZoneLegend from '../components/ZoneLegend';
import TeamModal from '../components/TeamModal';

const CRITERIA = [
  'Maior número de vitórias',
  'Maior saldo de gols',
  'Maior número de gols pró',
  'Confronto direto (somente entre dois clubes empatados)',
  'Menor número de cartões vermelhos',
  'Menor número de cartões amarelos',
  'Sorteio',
];

export default function Standings() {
  const { standings, config, simulateAll, clearResults } = useTournament();
  const [selected, setSelected] = useState(null);
  const { table } = standings;
  const counts = getZoneCounts(table);
  const champion = table[0];
  const z4 = table.slice(-4);

  return (
    <div className="page">
      <header className="page-header page-header--compact">
        <div>
          <span className="kicker">Tabela ao vivo · 38ª rodada</span>
          <h1>Classificação</h1>
          <p>
            Do título ao Z-4. Cada placar altera pontos, saldo e posição imediatamente, com os
            critérios de desempate do Art. 15 do REC 2026.
          </p>
        </div>
        <div className="page-header__actions">
          <button type="button" className="btn btn--primary" onClick={simulateAll}>
            <Play size={16} /> Simular rodada
          </button>
          <button type="button" className="btn" onClick={clearResults}>
            <RotateCcw size={16} /> Limpar
          </button>
        </div>
      </header>

      {standings.isPartial ? (
        <div className="notice notice--warning">
          <AlertTriangle size={17} />
          <div>
            <strong>Tabela parcial.</strong> {standings.completed} de 10 jogos foram simulados. As
            posições podem mudar até o último placar.{' '}
            <Link to="/jogos">Completar os jogos pendentes</Link>.
          </div>
        </div>
      ) : null}

      {standings.completed === 0 ? (
        <div className="notice notice--info">
          <Trophy size={17} />
          <div>
            <strong>Cenário de partida.</strong> Tabela oficial após a 37ª rodada. Use o simulador
            para escrever o desfecho da 38ª rodada.
          </div>
        </div>
      ) : null}

      <div className="with-sidebar">
        <section className="panel">
          <div className="panel__head">
            <div>
              <span className="kicker">Série A · 2026</span>
              <h2>Tabela completa</h2>
            </div>
            <span className={`status-pill ${standings.isFinal ? 'status-pill--done' : ''}`}>
              {standings.isFinal ? 'Rodada completa' : `${standings.completed}/10 simulados`}
            </span>
          </div>
          <ZoneLegend />
          <StandingsTable table={table} onSelectTeam={setSelected} />
          <div className="table-footer">
            <span>Clique em um clube para ver a situação e simular o resultado dele.</span>
            <span>PTS · J · V · E · D · GP · GC · SG · Máx</span>
          </div>
        </section>

        <aside className="sidebar">
          <section className="panel panel--tight">
            <h3 className="panel__title">
              <Trophy size={16} /> Pódio e zonas
            </h3>
            <div className="zone-summary">
              {ZONE_ORDER.map((zone) => {
                if (!counts[zone]) return null;
                return (
                  <div className="zone-summary__row" key={zone}>
                    <span className="zone-dot" style={{ background: ZONE_META[zone].color }} />
                    <span>{ZONE_META[zone].label}</span>
                    <strong>{counts[zone]}</strong>
                  </div>
                );
              })}
            </div>
            <div className="zone-highlight">
              <div>
                <span>Líder</span>
                <strong>{TEAM_BY_ID[champion.teamId].name}</strong>
                <small>{champion.points} pts</small>
              </div>
              <div>
                <span>Z-4</span>
                <strong>{z4.map((entry) => TEAM_BY_ID[entry.teamId].abbr).join(' · ')}</strong>
                <small>17º ao 20º</small>
              </div>
            </div>
          </section>

          <section className="panel panel--tight">
            <h3 className="panel__title">
              <ListOrdered size={16} /> Critérios de desempate
            </h3>
            <ol className="criteria-list">
              {CRITERIA.map((criterion) => (
                <li key={criterion}>{criterion}</li>
              ))}
            </ol>
            <p className="tiny-note">
              O confronto direto só é aplicado quando exatamente dois clubes seguem empatados nos
              critérios anteriores. Em empates com três ou mais clubes, o critério é ignorado.
            </p>
          </section>

          <section className="panel panel--tight">
            <h3 className="panel__title">
              <ArrowDownToLine size={16} /> Leitura rápida
            </h3>
            <ul className="reading-list">
              <li>
                <span style={{ background: ZONE_META.champion.color }} /> Título
              </li>
              <li>
                <span style={{ background: ZONE_META['libertadores-grupo'].color }} /> Libertadores
                direta
              </li>
              <li>
                <span style={{ background: ZONE_META['libertadores-pre'].color }} /> Pré-Libertadores
              </li>
              <li>
                <span style={{ background: ZONE_META.sudamericana.color }} /> Sul-Americana
              </li>
              <li>
                <span style={{ background: ZONE_META.rebaixamento.color }} /> Z-4
              </li>
            </ul>
            <Link to="/continental" className="text-link">
              Configurar vagas continentais <ChevronRight size={15} />
            </Link>
          </section>

          <p className="sidebar-note">
            Configuração atual: top {config.libertadoresDirect} direto, {config.libertadoresPrelim}{' '}
            pré-Libertadores e {config.sudamericana} vagas na Sul-Americana
            {config.gremioCopaBrasil ? ', com vaga extra do Grêmio se não rebaixado' : ''}.
          </p>
        </aside>
      </div>

      {selected ? <TeamModal teamId={selected} onClose={() => setSelected(null)} /> : null}
    </div>
  );
}
