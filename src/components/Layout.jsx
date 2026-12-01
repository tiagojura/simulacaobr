import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownToLine,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Flag,
  GitBranch,
  Globe2,
  Info,
  Menu,
  Moon,
  Share2,
  SlidersHorizontal,
  Sun,
  Table2,
  Trophy,
  X,
} from 'lucide-react';
import Logo from './Logo';
import { useTournament } from '../context/TournamentContext';

const NAV_ITEMS = [
  { to: '/', label: 'Início', icon: Trophy, end: true },
  { to: '/classificacao', label: 'Classificação', icon: Table2 },
  { to: '/jogos', label: 'Jogos', icon: CalendarDays },
  { to: '/simulador', label: 'Simulador', icon: SlidersHorizontal },
  { to: '/em-jogo', label: 'Em jogo', icon: Flag },
  { to: '/rebaixamento', label: 'Rebaixamento', icon: ArrowDownToLine },
  { to: '/continental', label: 'Continental', icon: Globe2 },
  { to: '/cenarios', label: 'Cenários', icon: GitBranch },
  { to: '/estatisticas', label: 'Estatísticas', icon: BarChart3 },
];

function ScrollToTop() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);
  return null;
}

function Toast() {
  const { toast } = useTournament();
  if (!toast) return null;
  const Icon = toast.type === 'error' ? AlertTriangle : toast.type === 'info' ? Info : CheckCircle2;
  return (
    <div className={`toast toast--${toast.type}`} role="status" aria-live="polite">
      <Icon size={18} aria-hidden="true" />
      <span>{toast.message}</span>
    </div>
  );
}

export default function Layout() {
  const { standings, theme, toggleTheme, shareScenario, toast } = useTournament();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen);
    return () => document.body.classList.remove('menu-open');
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <div className="app-shell">
      <ScrollToTop />
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>

      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="header-brand" aria-label="Brasileirão 2026 — página inicial">
            <Logo size="sm" withWordmark />
          </Link>

          <nav className="nav-desktop" aria-label="Navegação principal">
            {NAV_ITEMS.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end} className="nav-link">
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            <span className="round-chip">
              <span className="live-dot" aria-hidden="true" />
              38ª rodada · 02/12
            </span>
            <button
              type="button"
              className="icon-button"
              onClick={shareScenario}
              title="Compartilhar cenário atual"
              aria-label="Compartilhar cenário atual"
            >
              <Share2 size={18} />
            </button>
            <button
              type="button"
              className="icon-button"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              type="button"
              className="icon-button menu-button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {standings.isPartial ? (
          <div className="partial-banner" role="status">
            <AlertTriangle size={15} aria-hidden="true" />
            Tabela parcial: {standings.completed} de 10 jogos simulados.
            <Link to="/jogos">Completar rodada</Link>
          </div>
        ) : null}
      </header>

      {menuOpen ? (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu de navegação">
          <nav className="mobile-menu__nav">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className="mobile-menu__link">
                <Icon size={20} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
            <NavLink to="/sobre" className="mobile-menu__link">
              <Info size={20} aria-hidden="true" />
              <span>Sobre o projeto</span>
            </NavLink>
          </nav>
        </div>
      ) : null}

      <main id="conteudo" className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="footer-grid">
          <div>
            <Logo size="sm" />
            <p>
              Projeto independente de acompanhamento da 38ª rodada do Campeonato Brasileiro
              Série A 2026. Não é um site oficial da CBF.
            </p>
          </div>
          <div>
            <h4>Navegação</h4>
            <div className="footer-links">
              <Link to="/classificacao">Classificação</Link>
              <Link to="/jogos">Jogos</Link>
              <Link to="/simulador">Simulador</Link>
              <Link to="/cenarios">Cenários</Link>
              <Link to="/sobre">Sobre e fontes</Link>
            </div>
          </div>
          <div>
            <h4>Rodada final</h4>
            <p>Quarta-feira, 02/12/2026 — 21h30 (Brasília)</p>
            <p className="footer-note">
              10 jogos simultâneos. Tabela recalculada a cada placar.
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>BRASILEIRÃO 2026 · A GRANDE DECISÃO</span>
          <span>Dados de 01/12/2026 · funcionamento offline após o carregamento</span>
        </div>
      </footer>

      {toast ? <Toast /> : null}
    </div>
  );
}
