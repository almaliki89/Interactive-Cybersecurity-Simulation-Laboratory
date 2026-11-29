import React from 'react';
import { useSimulationStore, SimulationId } from '../../stores/simulationStore';
import { translations } from '../../i18n/translations';
import {
  Shield,
  Network,
  Globe,
  Lock,
  Terminal,
  Activity,
  Key,
  ArrowRight,
  CheckCircle2,
  Compass,
} from 'lucide-react';

interface ConceptNode {
  id: string;
  simulationId: SimulationId;
  titleKey: string;
  defaultTitle: string;
  category: string;
  defaultDesc: string;
  dependencies: string[];
  x: number;
  y: number;
  icon: React.ComponentType<{ className?: string }>;
}

const CONCEPTS: ConceptNode[] = [
  {
    id: 'networking_basics',
    simulationId: 'landing',
    titleKey: 'networking_basics',
    defaultTitle: 'Network Packet Flow',
    category: 'Fundamentals',
    defaultDesc: 'Packets, routing, ports, and stateful perimeter enforcement.',
    dependencies: [],
    x: 16,
    y: 45,
    icon: Network,
  },
  {
    id: 'tcp_handshake',
    simulationId: 'tcp',
    titleKey: 'tcp_handshake',
    defaultTitle: 'TCP 3-Way Handshake',
    category: 'Networking',
    defaultDesc: 'SYN, SYN-ACK, ACK sequence numbers, packet loss, and retransmissions.',
    dependencies: ['networking_basics'],
    x: 38,
    y: 22,
    icon: ArrowRight,
  },
  {
    id: 'dns_resolution',
    simulationId: 'dns',
    titleKey: 'dns_resolution',
    defaultTitle: 'DNS Hierarchical Resolution',
    category: 'Networking',
    defaultDesc: 'Root servers, TLDs, Authoritative servers, caching & TTLs.',
    dependencies: ['networking_basics'],
    x: 38,
    y: 55,
    icon: Globe,
  },
  {
    id: 'firewall_rules',
    simulationId: 'firewall',
    titleKey: 'firewall_rules',
    defaultTitle: 'Firewall Rule Engine',
    category: 'Perimeter Defense',
    defaultDesc: 'Ordered ACL evaluation, stateful inspection, ALLOW/DENY/DROP policies.',
    dependencies: ['networking_basics'],
    x: 38,
    y: 84,
    icon: Shield,
  },
  {
    id: 'http_flow',
    simulationId: 'http',
    titleKey: 'http_flow',
    defaultTitle: 'HTTP Full Request Lifecycle',
    category: 'Web Security',
    defaultDesc: 'Browser -> Web Server -> Worker App -> Database query pipeline.',
    dependencies: ['tcp_handshake', 'dns_resolution'],
    x: 62,
    y: 22,
    icon: Globe,
  },
  {
    id: 'tls_handshake',
    simulationId: 'tls',
    titleKey: 'tls_handshake',
    defaultTitle: 'TLS 1.3 Cryptographic Handshake',
    category: 'Cryptography & Web',
    defaultDesc: 'Certificates, CA validation, Diffie-Hellman keys, and encrypted streams.',
    dependencies: ['http_flow'],
    x: 84,
    y: 22,
    icon: Lock,
  },
  {
    id: 'crypto_lab',
    simulationId: 'crypto',
    titleKey: 'crypto_lab',
    defaultTitle: 'Hashing & Avalanche Effect',
    category: 'Cryptography',
    defaultDesc: 'Cryptographic hash functions, bit change diffusion, and collisions.',
    dependencies: ['networking_basics'],
    x: 62,
    y: 58,
    icon: Key,
  },
  {
    id: 'linux_perms',
    simulationId: 'linux',
    titleKey: 'linux_perms',
    defaultTitle: 'Linux Permissions & DAC',
    category: 'System Hardening',
    defaultDesc: 'User, group, other permissions (rwx), octal notation, and access checks.',
    dependencies: ['networking_basics'],
    x: 62,
    y: 84,
    icon: Terminal,
  },
  {
    id: 'siem_correlation',
    simulationId: 'siem',
    titleKey: 'siem_analysis',
    defaultTitle: 'SIEM Event Correlation',
    category: 'SOC & Blue Team',
    defaultDesc: 'Log ingestion, sliding window correlation rules, and brute-force detection.',
    dependencies: ['firewall_rules', 'linux_perms'],
    x: 84,
    y: 74,
    icon: Activity,
  },
];

export const KnowledgeMap: React.FC = () => {
  const language = useSimulationStore((s) => s.language);
  const t = translations[language];

  const setActiveSimulation = useSimulationStore((s) => s.setActiveSimulation);
  const completedChallenges = useSimulationStore((s) => s.completedChallenges);

  return (
    <div className="flex-1 h-full zorg-canvas text-[var(--zorg-text-primary)] flex flex-col p-4 sm:p-6 overflow-y-auto select-none">
      {/* Header */}
      <div className="max-w-5xl mx-auto w-full mb-5">
        <div className="flex items-center gap-2 text-[var(--zorg-accent-cyan)] text-xs font-semibold mb-1">
          <Compass className="w-4 h-4" />
          <span>{t.knowledgeMap.subtitle}</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--zorg-text-primary)] tracking-tight">
          {t.knowledgeMap.title}
        </h1>
        <p className="text-sm text-[var(--zorg-text-secondary)] mt-1">
          {t.knowledgeMap.desc}
        </p>
      </div>

      {/* Visual Graph Viewport */}
      <div className="max-w-5xl mx-auto w-full flex-1 overflow-x-auto rounded-2xl border border-[var(--zorg-border-subtle)] zorg-surface">
        <div className="relative min-w-[780px] lg:min-w-0 w-full min-h-[580px] h-full p-4 overflow-hidden">
          {/* SVG Dependency Lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <defs>
              <marker
                id="arrow"
                viewBox="0 0 10 10"
                refX="6"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--zorg-accent-cyan)" opacity="0.6" />
              </marker>
            </defs>

            {CONCEPTS.flatMap((target) =>
              target.dependencies.map((sourceId) => {
                const source = CONCEPTS.find((c) => c.id === sourceId);
                if (!source) return null;

                return (
                  <line
                    key={`${source.id}->${target.id}`}
                    x1={`${source.x}%`}
                    y1={`${source.y}%`}
                    x2={`${target.x}%`}
                    y2={`${target.y}%`}
                    stroke="var(--zorg-accent-cyan)"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    opacity="0.4"
                    markerEnd="url(#arrow)"
                  />
                );
              })
            )}
          </svg>

          {/* Nodes */}
          {CONCEPTS.map((concept) => {
            const Icon = concept.icon;
            const isDone = completedChallenges.includes(concept.id);

            const nodeData = (t.knowledgeMap.nodes as Record<string, { title?: string; category?: string; desc?: string }> | undefined)?.[concept.titleKey];
            const nodeTitle = nodeData?.title || concept.defaultTitle;
            const nodeCategory = nodeData?.category || concept.category;
            const nodeDesc = nodeData?.desc || concept.defaultDesc;

            return (
              <div
                key={concept.id}
                style={{ left: `${concept.x}%`, top: `${concept.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
              >
                <button
                  type="button"
                  onClick={() => setActiveSimulation(concept.simulationId)}
                  className="w-52 p-3.5 rounded-xl zorg-card hover:border-cyan-500/60 cursor-pointer shadow-sm hover:-translate-y-0.5 transition-all group text-start"
                >
                  <div className="flex items-center justify-between mb-2 gap-2">
                    <span className="text-[11px] font-mono text-[var(--zorg-accent-cyan)] font-semibold truncate">
                      {nodeCategory}
                    </span>
                    {isDone ? (
                      <span className="flex items-center gap-1 text-[11px] text-emerald-500 font-medium shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      </span>
                    ) : (
                      <span className="text-[11px] text-[var(--zorg-text-muted)] group-hover:text-[var(--zorg-accent-cyan)] transition-colors shrink-0">
                        {t.knowledgeMap.launchLab}
                      </span>
                    )}
                  </div>

                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] flex items-center justify-center shrink-0 text-[var(--zorg-accent-cyan)] group-hover:border-cyan-500/50">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold text-[var(--zorg-text-primary)] group-hover:text-[var(--zorg-accent-cyan)] transition-colors leading-tight">
                        {nodeTitle}
                      </h3>
                      <p className="text-[11px] text-[var(--zorg-text-secondary)] mt-1 line-clamp-2 leading-relaxed">
                        {nodeDesc}
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
