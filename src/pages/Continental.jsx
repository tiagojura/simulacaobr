import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Globe2,
  Info,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useTournament } from '../context/TournamentContext';
import { TEAM_BY_ID } from '../data/teams';
import {
  DEFAULT_CONFIG,
  ZONE_META,
  getConfigSummary,
  validateConfig,
} from '../utils/calculations';
import TeamBadge from '../components/TeamBadge';
import TeamModal from '../components/TeamModal';
import ZoneLegend from '../components/ZoneLegend';

function ClubRow({ entry, highlight = false, onClick }) {
  const team = TEAM_BY_ID[entry.teamId];
  return (
    <button type="button" className={`club-row ${highlight ? 'club-row--highlight' : ''}`} onClick={onClick}>
      <span className="club-row__pos">{entry.position}º</span>
      <TeamBadge teamId={entry.teamId} size="xs" />
      <span className="club-row__name">{team.name}</span>
      <span className="club-row__pts">{entry.points} pts</span>
    </button>
  );
}

function ZoneGroup({ title, tone, entries, note, onSelect, highlightId }) {
  return (
    <section className={`zone-group zone-group--${tone}`}>
      <header>
        <Trophy size={15} aria-hidden="true" />
        <h3>{title}</h3>
        <span className="count-badge count-badge--sm">{entries.length}</span>
      </header>
      {entries.length ? (
        <div className="zone-group__list">
          {entries.map((entry) => (
            <ClubRow
              key={entry.teamId}
              entry={entry}
              onClick={() => onSelect(entry.teamId)}
              highlight={entry.teamId === highlightId}
            />
          ))}
        </div>
      ) : (
        <p className="empty-state empty-state--small">Nenhum clube nesta faixa com a configuração atual.</p>
      )}
      {note ? <p className="zone-group__note">{note}</p> : null}
    </section>
  );
}

export default function Continental() {
  const { standings, config, updateConfig, resetConfig } = useTournament();
  const [selected, setSelected] = useState(null);
  const { table, assignments } = standings;
  const summary = getConfigSummary(config);
  const check = validateConfig(config);

  const byIds = (ids) => table.filter((entry) => ids.has(entry.teamId));
  const direct = byIds(assignments.directIds);
  const prelim = byIds(assignments.prelimIds);
  const extra = byIds(assignments.specialIds);
  const sud = byIds(assignments.sudamericanaIds);
  const neutral = table.filter((entry) => entry.zone === 'neutro');
  const z4 = table.filter((entry) => entry.position >= 17);
  const gremio = table.find((entry) => entry.teamId === 'gremio');

  const presetStandard = () => {
    updateConfig(DEFAULT_CONFIG);
  };

  return (
    <div className="page">
      <header className="page-header page-header--green">
        <div>
          <span className="kicker">Vagas continentais</span>
          <h1>Libertadores e Sul-Americana</h1>
          <p>
            O Brasileirão distribui vagas continentais por posição. Como o número de classificados
            para a Libertadores muda a faixa da Sul-Americana, o modelo é configurável e mostra o
            efeito em cada clube.
          </p>
        </div>
        <div className="header-stat">
          <span>Vagas configuradas</span>
          <strong>{summary.libertadores + summary.sudamericana}</strong>
          <small>
            {summary.libertadores} Libertadores + {summary.sudamericana} Sul-Americana
          </small>
        </div>
      </header>

      <div className="continental-layout">
        <aside className="panel config-panel">
          <div className="panel__head panel__head--tight">
            <div>
              <span className="kicker">Regulamento</span>
              <h2>
                <SlidersHorizontal size={18} /> Configurar vagas
              </h2>
            </div>
          </div>

          <div className="config-field">
            <div className="config-field__label">
              <label htmlFor="direct-spots">Libertadores — fase de grupos</label>
              <strong>{config.libertadoresDirect}</strong>
            </div>
            <input
              id="direct-spots"
              type="range"
              min="1"
              max="10"
              step="1"
              value={config.libertadoresDirect}
              onChange={(event) => updateConfig({ libertadoresDirect: Number(event.target.value) })}
            />
            <span className="config-field__hint">Posições 1º ao {config.libertadoresDirect}º</span>
          </div>

          <div className="config-field">
            <div className="config-field__label">
              <label htmlFor="prelim-spots">Libertadores — fase preliminar</label>
              <strong>{config.libertadoresPrelim}</strong>
            </div>
            <input
              id="prelim-spots"
              type="range"
              min="0"
              max="6"
              step="1"
              value={config.libertadoresPrelim}
              onChange={(event) => updateConfig({ libertadoresPrelim: Number(event.target.value) })}
            />
            <span className="config-field__hint">
              Posições {config.libertadoresDirect + 1}º ao{' '}
              {config.libertadoresDirect + config.libertadoresPrelim}º
            </span>
          </div>

          <div className="config-field">
            <div className="config-field__label">
              <label htmlFor="sud-spots">Copa Sul-Americana</label>
              <strong>{config.sudamericana}</strong>
            </div>
            <input
              id="sud-spots"
              type="range"
              min="0"
              max="10"
              step="1"
              value={config.sudamericana}
              onChange={(event) => updateConfig({ sudamericana: Number(event.target.value) })}
            />
            <span className="config-field__hint">
              Faixa seguinte, excluindo clubes já na Libertadores
            </span>
          </div>

          <label className="toggle-field">
            <input
              type="checkbox"
              checked={config.gremioCopaBrasil}
              onChange={(event) => updateConfig({ gremioCopaBrasil: event.target.checked })}
            />
            <span className="toggle-switch" aria-hidden="true" />
            <span>
              <strong>Vaga extra do Grêmio</strong>
              <small>Copa do Brasil, se o clube não estiver rebaixado</small>
            </span>
          </label>

          <div className={`config-summary ${check.valid ? '' : 'is-invalid'}`}>
            <div>
              <span>Libertadores</span>
              <strong>{summary.libertadores}</strong>
            </div>
            <div>
              <span>Sul-Americana</span>
              <strong>{summary.sudamericana}</strong>
            </div>
            <div>
              <span>Total continental</span>
              <strong>{summary.totalContinental}</strong>
            </div>
          </div>

          {!check.valid ? (
            <p className="config-error">{check.errors[0]}</p>
          ) : (
            <p className="tiny-note">
              A soma precisa caber em 16 clubes para que o Z-4 permaneça isolado. Máximo de 16.
            </p>
          )}

          <div className="config-actions">
            <button type="button" className="btn btn--sm btn--primary" onClick={presetStandard}>
              <Sparkles size={14} /> Padrão 2026
            </button>
            <button type="button" className="btn btn--sm" onClick={resetConfig}>
              <RotateCcw size={14} /> Restaurar
            </button>
          </div>

          <div className="config-note">
            <ShieldCheck size={15} />
            <p>
              A configuração vale para classificação, simulador, cenários e gráficos. Nada é enviado
              para fora do navegador.
            </p>
          </div>
        </aside>

        <div className="continental-main">
          <section className="panel">
            <div className="panel__head">
              <div>
                <span className="kicker">Mapa das 20 posições</span>
                <h2>Quem ocupa cada faixa</h2>
              </div>
              <span className="status-pill">
                {standings.completed === 0 ? 'Antes da rodada' : `${standings.completed}/10 jogos`}
              </span>
            </div>
            <div className="position-strip">
              {table.map((entry) => (
                <button
                  type="button"
                  key={entry.teamId}
                  className={`position-cell ${entry.position === 1 ? 'is-champion' : ''}`}
                  style={{ '--cell-color': entry.zoneMeta?.color }}
                  onClick={() => setSelected(entry.teamId)}
                  title={`${entry.position}º ${TEAM_BY_ID[entry.teamId].name} — ${entry.zoneMeta?.label}`}
                >
                  <span>{entry.position}</span>
                  <strong>{TEAM_BY_ID[entry.teamId].abbr}</strong>
                </button>
              ))}
            </div>
            <ZoneLegend />
          </section>

          <div className="zone-groups">
            <ZoneGroup
              title="Libertadores — grupos"
              tone="green"
              entries={direct}
              onSelect={setSelected}
              note={
                config.gremioCopaBrasil
                  ? 'Inclui a vaga do campeão e as vagas por posição.'
                  : 'Faixa definida apenas pela classificação.'
              }
            />
            <ZoneGroup
              title="Libertadores — preliminar"
              tone="lime"
              entries={prelim}
              onSelect={setSelected}
              note="A fase preliminar antecede a fase de grupos."
            />
            <ZoneGroup
              title="Vaga extra do Grêmio"
              tone="gold"
              entries={extra}
              onSelect={setSelected}
              highlightId="gremio"
              note={
                !config.gremioCopaBrasil
                  ? 'Vaga extra desativada na configuração.'
                  : gremio?.position >= 17
                    ? 'O Grêmio está no Z-4 neste cenário: a vaga extra não é aplicada.'
                    : gremio && assignments.specialIds.has('gremio')
                      ? 'O Grêmio está fora da faixa da Libertadores e ocupa a vaga extra.'
                      : 'O Grêmio já está na faixa da Libertadores ou não está elegível.'
              }
            />
            <ZoneGroup
              title="Copa Sul-Americana"
              tone="blue"
              entries={sud}
              onSelect={setSelected}
              note="Faixa seguinte, pulando clubes já classificados para a Libertadores."
            />
            <ZoneGroup
              title="Sem vaga continental"
              tone="neutral"
              entries={neutral}
              onSelect={setSelected}
              note="Posições fora das faixas configuradas e acima do Z-4."
            />
            <ZoneGroup
              title="Rebaixamento"
              tone="red"
              entries={z4}
              onSelect={setSelected}
              note="Os quatro últimos caem para a Série B."
            />
          </div>

          <section className="panel">
            <div className="panel__head">
              <div>
                <span className="kicker">Entenda a cadeia</span>
                <h2>Por que a Sul-Americana se move</h2>
              </div>
            </div>
            <div className="explain-grid">
              <div>
                <span className="explain-number">01</span>
                <h3>Vagas por posição</h3>
                <p>
                  As primeiras posições ficam com a Libertadores. A faixa seguinte, já sem esses
                  clubes, forma a Sul-Americana.
                </p>
              </div>
              <div>
                <span className="explain-number">02</span>
                <h3>Vaga extra</h3>
                <p>
                  Se o Grêmio tem a vaga da Copa do Brasil e não está entre os classificados, ele
                  entra na Libertadores e a faixa da Sul-Americana desce uma posição.
                </p>
              </div>
              <div>
                <span className="explain-number">03</span>
                <h3>Rebaixamento</h3>
                <p>
                  Clube rebaixado não recebe vaga continental. Por isso a vaga extra do Grêmio só é
                  aplicada enquanto ele estiver fora do Z-4.
                </p>
              </div>
              <div>
                <span className="explain-number">04</span>
                <h3>Transparência</h3>
                <p>
                  O modelo não inventa probabilidades. Ele mostra posições, pontos e zonas a partir
                  da configuração escolhida.
                </p>
              </div>
            </div>
          </section>

          <div className="notice notice--info">
            <Info size={17} />
            <div>
              A CBF define as vagas e o regulamento de cada temporada; este site aplica um modelo
              configurável para explorar cenários. Confirme o regulamento oficial antes de tratar
              qualquer projeção como definitiva. <Link to="/sobre">Ver fontes</Link>.
            </div>
          </div>

          <div className="page-cta-row">
            <Link to="/cenarios" className="btn btn--primary">
              <Globe2 size={16} /> Testar um cenário continental
            </Link>
            <Link to="/classificacao" className="btn">
              Ver classificação <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>

      {selected ? <TeamModal teamId={selected} onClose={() => setSelected(null)} /> : null}
    </div>
  );
}
