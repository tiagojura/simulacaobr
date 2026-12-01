import { useEffect, useState } from 'react';
import { ROUND_DATE_ISO } from '../data/matches';

const TARGET = new Date(ROUND_DATE_ISO).getTime();

function getParts(diff) {
  const total = Math.max(0, diff);
  const days = Math.floor(total / 86400000);
  const hours = Math.floor((total % 86400000) / 3600000);
  const minutes = Math.floor((total % 3600000) / 60000);
  const seconds = Math.floor((total % 60000) / 1000);
  return { days, hours, minutes, seconds };
}

export function pad(value) {
  return String(value).padStart(2, '0');
}

export default function Countdown({ variant = 'full' }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const diff = TARGET - now;
  const started = diff <= 0;
  const { days, hours, minutes, seconds } = getParts(diff);

  if (started) {
    return (
      <div className={`countdown countdown--${variant} countdown--started`}>
        <div className="countdown__started">
          <span className="live-dot" aria-hidden="true" />
          <div>
            <strong>A bola está rolando</strong>
            <small>Os 10 jogos começaram às 21h30 de Brasília.</small>
          </div>
        </div>
      </div>
    );
  }

  const cells = [
    { label: 'dias', value: days },
    { label: 'horas', value: hours },
    { label: 'min', value: minutes },
    { label: 'seg', value: seconds },
  ];

  return (
    <div className={`countdown countdown--${variant}`} aria-label="Contagem regressiva para a rodada final">
      {cells.map((cell) => (
        <div className="countdown__cell" key={cell.label}>
          <strong>{pad(cell.value)}</strong>
          <span>{cell.label}</span>
        </div>
      ))}
    </div>
  );
}
