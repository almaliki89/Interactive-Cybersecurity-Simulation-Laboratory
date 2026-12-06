import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Cloud,
  Code2,
  Cpu,
  KeyRound,
  Landmark,
  Layers3,
  Network,
  ScanSearch,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { MACRO_DOMAINS } from '../../data/universeData';
import { MacroDomain, MacroDomainId } from '../../types/universe';

const DOMAIN_ICONS: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  FOUNDATIONS: Layers3,
  INFRASTRUCTURE: Network,
  APPSEC: Code2,
  CRYPTO_IAM: KeyRound,
  CLOUD_DEVOPS: Cloud,
  SECOPS: ShieldAlert,
  INVESTIGATION: ScanSearch,
  ENGINEERING: Wrench,
  SPECIALIZED: Cpu,
  GOVERNANCE_RANGE: Landmark,
};

const RING_LAYOUT = [
  { radius: 30, angles: [45, 135, 225, 315] },
  { radius: 39, angles: [-90, 30, 150] },
  { radius: 45.5, angles: [-30, 90, 210] },
];

const point = (radius: number, angle: number) => {
  const rad = (angle * Math.PI) / 180;
  return {
    x: 50 + radius * Math.cos(rad),
    y: 50 + radius * Math.sin(rad),
  };
};

interface DomainAtlasProps {
  isAr: boolean;
  onSelectDomain: (id: MacroDomainId) => void;
  onOpenAtlas: () => void;
  totalWorlds: number;
}

export const DomainAtlas: React.FC<DomainAtlasProps> = ({
  isAr,
  onSelectDomain,
  onOpenAtlas,
  totalWorlds,
}) => {
  const [activeId, setActiveId] = useState<MacroDomainId | null>(null);

  const nodes = useMemo(() => {
    const ordered = MACRO_DOMAINS.slice(0, 10);
    let cursor = 0;
    return RING_LAYOUT.flatMap((ring) =>
      ring.angles.map((angle) => {
        const domain: MacroDomain | undefined = ordered[cursor];
        cursor += 1;
        if (!domain) return null;
        const position = point(ring.radius, angle);
        return { domain, angle, ...position };
      })
    ).filter((node): node is { domain: MacroDomain; angle: number; x: number; y: number } => Boolean(node));
  }, []);

  const activeDomain = nodes.find((node) => node.domain.id === activeId)?.domain ?? null;
  const ticks = Array.from({ length: 60 }, (_, index) => index * 6);

  return (
    <div className="atlas-map-wrap" dir="ltr">
      <div className="atlas-map">
        <svg className="atlas-map-svg" viewBox="0 0 100 100" aria-hidden="true">
          <circle className="atlas-map-ring-dashed atlas-map-spin" cx="50" cy="50" r="48.5" />
          <circle className="atlas-map-ring" cx="50" cy="50" r="45.5" />
          <circle className="atlas-map-ring-dashed" cx="50" cy="50" r="39" strokeDasharray="1 5" />
          <circle className="atlas-map-ring" cx="50" cy="50" r="30" />
          <circle className="atlas-map-core-ring" cx="50" cy="50" r="24" strokeDasharray="3 4" />
          {ticks.map((angle) => {
            const inner = point(46.4, angle);
            const outer = point(48.2, angle);
            return (
              <line
                key={`tick-${angle}`}
                className="atlas-map-tick"
                x1={inner.x}
                y1={inner.y}
                x2={outer.x}
                y2={outer.y}
                opacity={angle % 30 === 0 ? 0.85 : 0.35}
              />
            );
          })}
          {nodes.map(({ domain, x, y }) => (
            <line
              key={`spoke-${domain.id}`}
              className="atlas-map-spoke"
              x1="50"
              y1="50"
              x2={x}
              y2={y}
              opacity={activeId === domain.id ? 0.9 : 0.35}
            />
          ))}
        </svg>

        <div
          className={`atlas-core${activeDomain ? ' is-inspecting' : ''}`}
          style={{ zIndex: 1 }}
        >
          {activeDomain ? (
            <>
              <span className="atlas-core-label">{activeDomain.code}</span>
              <strong className="atlas-core-title">
                {isAr ? activeDomain.nameAr : activeDomain.nameEn}
              </strong>
              <span className="atlas-core-meta">
                {activeDomain.worldIds.length} {isAr ? 'عوالم' : 'WORLDS'}
              </span>
              <button
                type="button"
                className="atlas-core-cta"
                onClick={() => onSelectDomain(activeDomain.id)}
              >
                {isAr ? 'افتح النطاق' : 'Open domain'}
                <ArrowUpRight size={11} />
              </button>
            </>
          ) : (
            <>
              <span className="atlas-core-label">ZORG CORE</span>
              <strong className="atlas-core-title">
                {isAr ? 'أطلس الميدان' : 'Field Atlas'}
              </strong>
              <span className="atlas-core-meta">
                {MACRO_DOMAINS.length} {isAr ? 'نطاقات' : 'DOMAINS'} · {totalWorlds}{' '}
                {isAr ? 'عالماً' : 'WORLDS'}
              </span>
              <span className="atlas-core-hint">
                {isAr ? 'مرّر فوق نطاق لاستكشافه، أو افتح الأطلس الكامل.' : 'Hover a domain to inspect it, or open the full atlas.'}
              </span>
              <button type="button" className="atlas-core-cta" onClick={onOpenAtlas}>
                {isAr ? 'الأطلس الكامل' : 'Full atlas'}
                <ArrowUpRight size={11} />
              </button>
            </>
          )}
        </div>

        {nodes.map(({ domain, x, y }) => {
          const Icon = DOMAIN_ICONS[domain.code] ?? Layers3;
          const label = isAr ? domain.nameAr : domain.nameEn;
          return (
            <button
              key={domain.id}
              type="button"
              className={`atlas-node${activeId === domain.id ? ' is-active' : ''}`}
              style={{ left: `${x}%`, top: `${y}%`, zIndex: 2 }}
              aria-label={`${domain.id} — ${label} (${domain.worldIds.length} ${isAr ? 'عوالم' : 'worlds'})`}
              onMouseEnter={() => setActiveId(domain.id)}
              onMouseLeave={() => setActiveId(null)}
              onFocus={() => setActiveId(domain.id)}
              onBlur={() => setActiveId(null)}
              onClick={() => onSelectDomain(domain.id)}
            >
              <Icon size={16} strokeWidth={1.7} />
              <span className="atlas-node-code">{domain.id}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
