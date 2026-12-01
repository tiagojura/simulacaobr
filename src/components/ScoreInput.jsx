import { Minus, Plus } from 'lucide-react';

export default function ScoreInput({ value, onChange, label, side }) {
  const numeric = Number.isInteger(value) ? value : '';
  return (
    <div className="score-input" data-side={side}>
      <button
        type="button"
        className="score-input__step"
        onClick={() => onChange((Number.isInteger(value) ? value : 0) - 1)}
        aria-label={`Diminuir gols ${label}`}
        tabIndex={-1}
      >
        <Minus size={14} />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min="0"
        max="20"
        pattern="[0-9]*"
        value={numeric}
        placeholder="–"
        aria-label={`Gols ${label}`}
        onChange={(event) => onChange(event.target.value)}
        onFocus={(event) => event.target.select()}
      />
      <button
        type="button"
        className="score-input__step"
        onClick={() => onChange((Number.isInteger(value) ? value : 0) + 1)}
        aria-label={`Aumentar gols ${label}`}
        tabIndex={-1}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
