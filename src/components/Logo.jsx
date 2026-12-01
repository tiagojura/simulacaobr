import { asset } from '../utils/assets';

export function Logo({ size = 'md', withWordmark = false, className = '' }) {
  return (
    <span className={`brand-logo brand-logo--${size} ${className}`}>
      <img src={asset('logo-brasileirao.svg')} alt="Logo oficial do Campeonato Brasileiro Série A" />
      {withWordmark ? (
        <span className="brand-logo__wordmark">
          <strong>Brasileirão</strong>
          <small>Série A 2026</small>
        </span>
      ) : null}
    </span>
  );
}

export default Logo;
