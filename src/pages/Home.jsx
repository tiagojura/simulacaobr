import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Flame,
  GitBranch,
  Globe2,
  Play,
  ShieldAlert,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useTournament } from '../context/TournamentContext';
import { TEAM_BY_ID } from '../data/teams';
import { getTeamSituation, formatGoalDifference } from '../utils/calculations';
import Countdown from '../components/Countdown';
import Logo from '../components/Logo';
import StandingsTable from '../components/StandingsTable';
import FixtureList from '../components/FixtureList';
import TeamBadge from '../components/TeamBadge';

const WATCH_IDS = ['internacional', 'gremio', 'corinthians', 'mirassol'];

export default function Home() {
  const { standings, config, results } = useTournament();
  const { table } = standings;
  const champion = table.find((entry) => getTeamSituation(entry, table, config, results).championConfirmed);
  const relegatedConfirmed = table.filter(
    (entry) => getTeamSituation(entry, table, config, results).relegatedConfirmed,
  );
  const directAlive = table.filter(
    (entry) => getTeamSituation(entry, table, config, results).directPossible,
  );
  const z4 = table.filter((entry) => entry.position >= 17);

  return (
    <div className="page page--home">
      <section className="hero">
        <div className="hero__glow" aria-hidden="true" />
        <div className="hero__content">
          <div className="hero__badges">
            <span className="kicker">
              <span className="live-dot" /> Rodada 38 · 02 de dezembro de 2026
            </span>
            <span className="hero__pill">Série A · 2026</span>
          </div>
          <h1>
            A grande
            <br />
            <span>decisão</span>
          </h1>
          <p className="hero__lead">
            Dez jogos simultâneos. Vinte clubes. Título, Libertadores, Sul-Americana e rebaixamento
            definidos em uma única noite. Escolha os placares e veja a tabela se mover em tempo real.
          </p>
          <div className="hero__actions">
            <Link to="/simulador" className="btn btn--primary btn--lg">
              <Play size={18} /> Simular a rodada
            </Link>
            <Link to="/classificacao" className="btn btn--lg">
              Ver classificação <ArrowRight size={17} />
            </Link>
          </div>
          <ul className="hero__facts">
            <li>
              <CheckCircle2 size={15} />
              {champion ? (
                <span>
                  <strong>{TEAM_BY_ID[champion.teamId].name}</strong> já é campeão
                </span>
              ) : (
                <span>Título em aberto</span>
              )}
            </li>
            <li>
              <ShieldAlert size={15} />
              <span>
                <strong>{relegatedConfirmed.length}</strong> clubes já rebaixados
              </span>
            </li>
            <li>
              <Flame size={15} />
              <span>
                <strong>{directAlive.length}</strong> clubes ainda podem alcançar a Libertadores
              </span>
            </li>
          </ul>
        </div>

        <div className="hero__side">
          <div className="hero__logo-frame">
            <Logo size="xl" />
            <span className="hero__logo-caption">Brasileirão Série A 2026</span>
          </div>
          <div className="hero__countdown-card">
            <div className="hero__countdown-head">
              <span>Bola rola em</span>
              <span className="hero__tz">21h30 · Brasília</span>
            </div>
            <Countdown />
            <p>Quarta-feira, 02/12/2026 · 10 jogos simultâneos</p>
          </div>
        </div>
      </section>

      <section className="stat-grid stat-grid--home" aria-label="Números da rodada final">
        <article className="stat-card">
          <span className="stat-card__icon stat-card__icon--gold">
            <Trophy size={19} />
          </span>
          <div>
            <span className="stat-card__label">Campeão confirmado</span>
            <strong>{champion ? TEAM_BY_ID[champion.teamId].name : 'Em aberto'}</strong>
            <small>{champion ? `${champion.points} pontos, ${champion.wins} vitórias` : 'Depende dos resultados'}</small>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-card__icon stat-card__icon--red">
            <ShieldAlert size={19} />
          </span>
          <div>
            <span className="stat-card__label">Rebaixados confirmados</span>
            <strong>{relegatedConfirmed.length} de 4</strong>
            <small>
              {relegatedConfirmed.length
                ? relegatedConfirmed.map((entry) => TEAM_BY_ID[entry.teamId].name).join(' e ')
                : 'Nenhum clube confirmado'}
            </small>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-card__icon stat-card__icon--green">
            <Globe2 size={19} />
          </span>
          <div>
            <span className="stat-card__label">Vagas continentais configuradas</span>
            <strong>{config.libertadoresDirect + config.libertadoresPrelim + config.sudamericana}</strong>
            <small>
              {config.libertadoresDirect} diretas + {config.libertadoresPrelim} pré +{' '}
              {config.sudamericana} Sul-Americana
            </small>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-card__icon stat-card__icon--blue">
            <CalendarDays size={19} />
          </span>
          <div>
            <span className="stat-card__label">Status da tabela</span>
            <strong>{standings.completed}/10 jogos</strong>
            <small>
              {standings.completed === 0
                ? 'Cenário original de 37 rodadas'
                : standings.isFinal
                  ? 'Rodada completa — tabela final'
                  : 'Tabela parcial: resultados pendentes'}
            </small>
          </div>
        </article>
      </section>

      <section className="section-grid">
        <div className="panel panel--table">
          <div className="panel__head">
            <div>
              <span className="kicker">Classificação ao vivo</span>
              <h2>Os seis primeiros</h2>
            </div>
            <Link to="/classificacao" className="text-link">
              Tabela completa <ChevronRight size={15} />
            </Link>
          </div>
          <StandingsTable table={table.slice(0, 6)} detailed={false} />
          <div className="mini-legend">
            <span>
              <span className="zone-dot" style={{ background: '#f4c95d' }} /> Título
            </span>
            <span>
              <span className="zone-dot" style={{ background: '#19d36b' }} /> Libertadores
            </span>
            <span>
              <span className="zone-dot" style={{ background: '#58a6ff' }} /> Sul-Americana
            </span>
            <span className="mini-legend__spacer" />
            <span>{standings.completed > 0 ? 'Tabela recalculada' : 'Antes da rodada'}</span>
          </div>
        </div>

        <div className="panel">
          <div className="panel__head">
            <div>
              <span className="kicker">Quarta-feira, 21h30</span>
              <h2>Os 10 jogos</h2>
            </div>
            <Link to="/jogos" className="text-link">
              Editar placares <ChevronRight size={15} />
            </Link>
          </div>
          <FixtureList />
          <p className="panel__footnote">Todos os jogos começam no mesmo horário, pelo horário de Brasília.</p>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <span className="kicker">A última rodada não perdoa</span>
            <h2>O que está em jogo</h2>
          </div>
          <Link to="/em-jogo" className="text-link">
            Todos os 20 clubes <ChevronRight size={15} />
          </Link>
        </div>
        <div className="watch-grid">
          {WATCH_IDS.map((teamId) => {
            const entry = table.find((item) => item.teamId === teamId);
            const situation = getTeamSituation(entry, table, config, results);
            const team = TEAM_BY_ID[teamId];
            return (
              <Link to="/em-jogo" className="watch-card" key={teamId}>
                <div className="watch-card__top">
                  <TeamBadge teamId={teamId} size="md" />
                  <span className={`watch-card__pos ${entry.position >= 17 ? 'is-danger' : ''}`}>
                    {entry.position}º
                  </span>
                </div>
                <h3>{team.name}</h3>
                <p>
                  {entry.points} pts · SG {formatGoalDifference(entry.goalDifference)} · máx.{' '}
                  {situation.maxPoints}
                </p>
                <span className={`watch-card__status ${entry.position >= 17 ? 'is-danger' : ''}`}>
                  {entry.position >= 17 ? 'Zona de rebaixamento' : 'Briga pela permanência'}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <span className="kicker">Explore a decisão</span>
            <h2>Quatro caminhos</h2>
          </div>
        </div>
        <div className="path-grid">
          <Link to="/rebaixamento" className="path-card path-card--red">
            <span className="path-card__icon">
              <ShieldAlert size={22} />
            </span>
            <h3>Central do rebaixamento</h3>
            <p>Quem já caiu, quem depende de si e quais combinações ainda mantêm cada clube vivo.</p>
            <span className="path-card__cta">
              Abrir central <ArrowRight size={15} />
            </span>
          </Link>
          <Link to="/continental" className="path-card path-card--green">
            <span className="path-card__icon">
              <Globe2 size={22} />
            </span>
            <h3>Libertadores e Sul-Americana</h3>
            <p>Vagas diretas, fase preliminar, vaga extra do Grêmio e a cadeia de vagas continentais.</p>
            <span className="path-card__cta">
              Ver zonas <ArrowRight size={15} />
            </span>
          </Link>
          <Link to="/cenarios" className="path-card path-card--gold">
            <span className="path-card__icon">
              <GitBranch size={22} />
            </span>
            <h3>Calculadora de cenários</h3>
            <p>Escolha um clube, monte a rodada e veja exatamente o que cada objetivo exige.</p>
            <span className="path-card__cta">
              Calcular cenário <ArrowRight size={15} />
            </span>
          </Link>
          <Link to="/estatisticas" className="path-card path-card--blue">
            <span className="path-card__icon">
              <BarChart3 size={22} />
            </span>
            <h3>Estatísticas da rodada</h3>
            <p>Pontos, saldo, gols, aproveitamento e o retrato visual da tabela simulada.</p>
            <span className="path-card__cta">
              Ver gráficos <ArrowRight size={15} />
            </span>
          </Link>
        </div>
      </section>

      <section className="cta-band">
        <div className="cta-band__text">
          <span className="kicker">
            <Sparkles size={14} /> Simulador completo
          </span>
          <h2>Escreva o final do campeonato</h2>
          <p>
            Altere qualquer placar, use o modo aleatório, salve cenários e compartilhe o link. A
            classificação inteira é recalculada com os critérios oficiais de desempate.
          </p>
        </div>
        <div className="cta-band__actions">
          <Link to="/simulador" className="btn btn--primary btn--lg">
            <Play size={18} /> Começar a simular
          </Link>
          <Link to="/jogos" className="btn btn--lg">
            Ver os jogos
          </Link>
        </div>
      </section>

      <p className="page-disclaimer">
        Projeto independente, sem vínculo com a CBF. Situações confirmadas são sempre matemáticas;
        projeções de vagas seguem o modelo configurável descrito em{' '}
        <Link to="/sobre">Sobre e fontes</Link>.
      </p>
    </div>
  );
}
