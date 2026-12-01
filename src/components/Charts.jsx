import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { TEAM_BY_ID } from '../data/teams';
import { ZONE_META, ZONE_ORDER } from '../utils/calculations';
import { useTournament } from '../context/TournamentContext';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

function palette(theme) {
  return {
    text: theme === 'dark' ? '#c9d8d0' : '#293a32',
    grid: theme === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(15,40,28,0.08)',
  };
}

export function PointsChart({ table }) {
  const { theme } = useTournament();
  const colors = palette(theme);
  const data = {
    labels: table.map((entry) => TEAM_BY_ID[entry.teamId].abbr),
    datasets: [
      {
        label: 'Pontos atuais',
        data: table.map((entry) => entry.points),
        backgroundColor: '#c8f04a',
        borderRadius: 4,
        barPercentage: 0.7,
      },
      {
        label: 'Máximo possível',
        data: table.map((entry) => entry.maxPoints),
        backgroundColor: theme === 'dark' ? 'rgba(88,166,255,0.35)' : 'rgba(31,95,168,0.25)',
        borderRadius: 4,
        barPercentage: 0.7,
      },
    ],
  };
  return (
    <Bar
      data={data}
      options={{
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: colors.text, boxWidth: 10, font: { size: 11 } } },
          tooltip: { backgroundColor: '#0b1711', borderColor: '#2a4436', borderWidth: 1 },
        },
        scales: {
          x: { ticks: { color: colors.text }, grid: { color: colors.grid } },
          y: { ticks: { color: colors.text, font: { size: 11 } }, grid: { display: false } },
        },
      }}
    />
  );
}

export function GoalDifferenceChart({ table }) {
  const { theme } = useTournament();
  const colors = palette(theme);
  const data = {
    labels: table.map((entry) => TEAM_BY_ID[entry.teamId].abbr),
    datasets: [
      {
        label: 'Saldo de gols',
        data: table.map((entry) => entry.goalDifference),
        backgroundColor: table.map((entry) =>
          entry.goalDifference >= 0 ? 'rgba(25,211,107,0.72)' : 'rgba(255,77,97,0.72)',
        ),
        borderRadius: 3,
      },
    ],
  };
  return (
    <Bar
      data={data}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { backgroundColor: '#0b1711', borderColor: '#2a4436', borderWidth: 1 },
        },
        scales: {
          x: { ticks: { color: colors.text, font: { size: 10 } }, grid: { display: false } },
          y: { ticks: { color: colors.text }, grid: { color: colors.grid } },
        },
      }}
    />
  );
}

export function GoalsChart({ table }) {
  const { theme } = useTournament();
  const colors = palette(theme);
  const data = {
    labels: table.map((entry) => TEAM_BY_ID[entry.teamId].abbr),
    datasets: [
      {
        label: 'Gols pró',
        data: table.map((entry) => entry.goalsFor),
        backgroundColor: '#58a6ff',
        borderRadius: 3,
      },
      {
        label: 'Gols contra',
        data: table.map((entry) => entry.goalsAgainst),
        backgroundColor: 'rgba(255,77,97,0.55)',
        borderRadius: 3,
      },
    ],
  };
  return (
    <Bar
      data={data}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: colors.text, boxWidth: 10, font: { size: 11 } } },
          tooltip: { backgroundColor: '#0b1711', borderColor: '#2a4436', borderWidth: 1 },
        },
        scales: {
          x: { ticks: { color: colors.text, font: { size: 10 } }, grid: { display: false } },
          y: { ticks: { color: colors.text }, grid: { color: colors.grid } },
        },
      }}
    />
  );
}

export function ZoneChart({ table }) {
  const { theme } = useTournament();
  const counts = Object.fromEntries(ZONE_ORDER.map((zone) => [zone, 0]));
  for (const entry of table) counts[entry.zone] = (counts[entry.zone] ?? 0) + 1;
  const zones = ZONE_ORDER.filter((zone) => counts[zone] > 0);
  const data = {
    labels: zones.map((zone) => ZONE_META[zone].short),
    datasets: [
      {
        data: zones.map((zone) => counts[zone]),
        backgroundColor: zones.map((zone) => ZONE_META[zone].color),
        borderColor: theme === 'dark' ? '#0c1712' : '#ffffff',
        borderWidth: 3,
      },
    ],
  };
  return (
    <Doughnut
      data={data}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: palette(theme).text, boxWidth: 10, font: { size: 11 } },
          },
          tooltip: { backgroundColor: '#0b1711', borderColor: '#2a4436', borderWidth: 1 },
        },
      }}
    />
  );
}
