import { ZONE_META, ZONE_ORDER } from '../utils/calculations';

export default function ZoneLegend({ zones = ZONE_ORDER, compact = false }) {
  return (
    <div className={`zone-legend ${compact ? 'zone-legend--compact' : ''}`}>
      {zones.map((zone) => {
        const meta = ZONE_META[zone];
        if (!meta) return null;
        return (
          <span className="zone-legend__item" key={zone}>
            <span className="zone-legend__dot" style={{ background: meta.color }} aria-hidden="true" />
            <span>{compact ? meta.short : meta.label}</span>
          </span>
        );
      })}
    </div>
  );
}
