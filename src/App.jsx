import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { TournamentProvider } from './context/TournamentContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Standings from './pages/Standings';
import Matches from './pages/Matches';
import Simulator from './pages/Simulator';
import AtStake from './pages/AtStake';
import Relegation from './pages/Relegation';
import Continental from './pages/Continental';
import Scenarios from './pages/Scenarios';
import Stats from './pages/Stats';
import About from './pages/About';

export default function App() {
  return (
    <TournamentProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="classificacao" element={<Standings />} />
            <Route path="jogos" element={<Matches />} />
            <Route path="simulador" element={<Simulator />} />
            <Route path="em-jogo" element={<AtStake />} />
            <Route path="rebaixamento" element={<Relegation />} />
            <Route path="continental" element={<Continental />} />
            <Route path="cenarios" element={<Scenarios />} />
            <Route path="estatisticas" element={<Stats />} />
            <Route path="sobre" element={<About />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </TournamentProvider>
  );
}
