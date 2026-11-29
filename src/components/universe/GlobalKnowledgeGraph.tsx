import React, { useState } from 'react';
import { useSimulationStore, SimulationId } from '../../stores/simulationStore';
import { WORLDS_REGISTRY } from '../../data/universeData';
import { Compass, Play } from 'lucide-react';

interface GraphNode {
  id: number;
  labelAr: string;
  labelEn: string;
  domainId: string;
  x: number;
  y: number;
  connections: number[];
}

const GRAPH_NODES: GraphNode[] = [
  // Foundations (A)
  { id: 1, labelAr: 'ثالوث CIA والمخاطر', labelEn: 'CIA Triad & Risk', domainId: 'A', x: 9, y: 34, connections: [2, 3, 15] },
  { id: 2, labelAr: 'عمارة الحاسوب والذاكرة', labelEn: 'Computer Internals', domainId: 'A', x: 9, y: 68, connections: [5, 6] },

  // Infrastructure (B)
  { id: 3, labelAr: 'الشبكات وتوجيه الحزم', labelEn: 'Networking & Routing', domainId: 'B', x: 26, y: 16, connections: [4, 8, 18] },
  { id: 4, labelAr: 'جدران الحماية وIDS', labelEn: 'Firewall & Ingress', domainId: 'B', x: 26, y: 40, connections: [24, 38] },
  { id: 5, labelAr: 'أمن لينكس وصلاحيات DAC', labelEn: 'Linux OS & DAC', domainId: 'B', x: 26, y: 64, connections: [20, 24] },
  { id: 6, labelAr: 'أمن ويندوز وسجلات الأحداث', labelEn: 'Windows Security Logs', domainId: 'B', x: 26, y: 88, connections: [7, 24, 28] },
  { id: 7, labelAr: 'Active Directory وKerberos', labelEn: 'Active Directory & Kerberos', domainId: 'B', x: 43, y: 88, connections: [16, 24, 60] },

  // Cloud (E) + AppSec (C) + Crypto (D) in Col 3 (x=43)
  { id: 18, labelAr: 'أمن الحوسبة السحابية S3', labelEn: 'Cloud Storage & SGs', domainId: 'E', x: 43, y: 12, connections: [20, 22] },
  { id: 8, labelAr: 'دورة بروتوكول HTTP', labelEn: 'HTTP Lifecycle', domainId: 'C', x: 43, y: 36, connections: [9, 10, 15] },
  { id: 15, labelAr: 'التشفير وشهادات PKI', labelEn: 'Crypto PKI & Avalanche', domainId: 'D', x: 43, y: 62, connections: [16, 17, 38] },

  // Containers (E) + AppSec & Web (C) + IAM (D) in Col 4 (x=61)
  { id: 20, labelAr: 'الحاويات وكوبرنيتيس K8s', labelEn: 'Docker & K8s Isolation', domainId: 'E', x: 61, y: 10, connections: [22, 60] },
  { id: 9, labelAr: 'أمن تطبيقات الويب OWASP', labelEn: 'Web AppSec & SQLi/XSS', domainId: 'C', x: 61, y: 29, connections: [10, 22] },
  { id: 10, labelAr: 'أمن واجهات API والمعدل', labelEn: 'API Security & Rate Limits', domainId: 'C', x: 61, y: 48, connections: [16, 17] },
  { id: 16, labelAr: 'إدارة الهوية RBAC', labelEn: 'IAM & Access Control', domainId: 'D', x: 61, y: 67, connections: [17, 18, 38] },
  { id: 17, labelAr: 'المصادقة وMFA وOAuth', labelEn: 'MFA & Authentication', domainId: 'D', x: 61, y: 86, connections: [38, 60] },

  // DevSecOps (E) + Zero Trust (H) + SecOps (F) + Forensics (G) in Col 5 (x=78)
  { id: 22, labelAr: 'خطوط الإنتاج DevSecOps', labelEn: 'CI/CD Security Gates', domainId: 'E', x: 78, y: 12, connections: [60] },
  { id: 38, labelAr: 'معمارية انعدام الثقة (Zero Trust)', labelEn: 'Zero Trust Decisions', domainId: 'H', x: 78, y: 31, connections: [60] },
  { id: 24, labelAr: 'مركز SOC وربط سجلات SIEM', labelEn: 'SOC Operations & SIEM', domainId: 'F', x: 78, y: 50, connections: [28, 31, 60] },
  { id: 28, labelAr: 'أمن الأجهزة وسلوك EDR', labelEn: 'EDR Process Lineage', domainId: 'F', x: 78, y: 69, connections: [31, 60] },
  { id: 31, labelAr: 'الأدلة الجنائية الرقمية', labelEn: 'Digital Forensics Timeline', domainId: 'G', x: 78, y: 88, connections: [60] },

  // Flagship Cyber Range (J)
  { id: 60, labelAr: 'الميدان السيبراني الشامل', labelEn: 'Integrated Cyber Range', domainId: 'J', x: 92, y: 50, connections: [] },
];

export const GlobalKnowledgeGraph: React.FC = () => {
  const language = useSimulationStore((s) => s.language);
  const setActiveSimulation = useSimulationStore((s) => s.setActiveSimulation);
  const setSelectedWorldId = useSimulationStore((s) => s.setSelectedWorldId);
  const [selectedNodeId, setSelectedNodeId] = useState<number>(60);

  const isAr = language === 'ar';
  const selectedNode = GRAPH_NODES.find((n) => n.id === selectedNodeId);
  const selectedWorld = selectedNodeId ? WORLDS_REGISTRY[selectedNodeId] : null;

  const nodeMap = new Map(GRAPH_NODES.map((n) => [n.id, n]));

  return (
    <div
      data-testid="global-knowledge-graph"
      className="flex-1 flex flex-col h-full overflow-hidden zorg-canvas text-[var(--zorg-text-primary)]"
    >
      {/* Top Header */}
      <div className="min-h-12 border-b border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-surface)] px-4 sm:px-6 py-2 flex items-center justify-between gap-4 shrink-0 z-10">
        <div className="flex items-center gap-2.5 min-w-0">
          <Compass className="w-4 h-4 text-[var(--zorg-accent-cyan)] shrink-0" />
          <h1 className="text-sm font-bold text-[var(--zorg-text-primary)] truncate">
            {isAr ? 'خارطة العلاقات والاعتماديات السيبرانية الشاملة' : 'Universal Cybersecurity Knowledge Graph'}
          </h1>
        </div>
        <span className="text-xs text-[var(--zorg-text-muted)] hidden md:inline shrink-0">
          {isAr
            ? 'انقر على أي عقدة لاستكشاف ترابط المفاهيم وفتح المحاكي'
            : 'Select any node to inspect cross-domain links & launch its lab'}
        </span>
      </div>

      {/* Main Split Body */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden min-h-0">
        {/* Graph Canvas Container (horizontally scrollable cleanly on narrow mobile screens) */}
        <div className="flex-1 min-w-0 overflow-x-auto overflow-y-auto lg:overflow-hidden zorg-canvas shrink-0 lg:shrink">
          <div className="relative min-w-[780px] lg:min-w-0 w-full h-[560px] lg:h-full select-none">
            {/* Subtle Grid Pattern */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-25">
              <defs>
                <pattern id="graph-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="var(--zorg-border-strong)" strokeWidth="0.8" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#graph-grid)" />
            </svg>

            {/* Render SVG Connection Lines between nodes */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {GRAPH_NODES.flatMap((source) =>
                source.connections.map((targetId) => {
                  const target = nodeMap.get(targetId);
                  if (!target) return null;

                  const isHighlighted =
                    selectedNodeId === source.id || selectedNodeId === target.id;

                  return (
                    <line
                      key={`${source.id}-${target.id}`}
                      x1={`${source.x}%`}
                      y1={`${source.y}%`}
                      x2={`${target.x}%`}
                      y2={`${target.y}%`}
                      stroke={isHighlighted ? 'var(--zorg-accent-cyan)' : 'var(--zorg-border-strong)'}
                      strokeWidth={isHighlighted ? 2.25 : 1.25}
                      strokeDasharray={isHighlighted ? 'none' : '4 4'}
                      opacity={isHighlighted ? 0.9 : 0.6}
                      className="transition-all duration-300"
                    />
                  );
                })
              )}
            </svg>

            {/* Render Interactive Nodes */}
            {GRAPH_NODES.map((node) => {
              const isSelected = selectedNodeId === node.id;
              const isTargetOfSelected = selectedNode?.connections.includes(node.id);

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  style={{
                    left: `${node.x}%`,
                    top: `${node.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`absolute z-10 cursor-pointer flex flex-col items-center group transition-transform duration-200 focus-visible:outline-none ${
                    isSelected ? 'scale-105 z-20' : 'hover:scale-105'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all shadow-md bg-[var(--zorg-bg-surface)] ${
                      isSelected
                        ? 'border-cyan-500 text-[var(--zorg-accent-cyan)] ring-4 ring-cyan-500/20'
                        : isTargetOfSelected
                        ? 'border-indigo-400 text-indigo-600 dark:text-indigo-300'
                        : 'border-[var(--zorg-border-subtle)] text-[var(--zorg-text-secondary)] hover:border-[var(--zorg-border-strong)]'
                    }`}
                  >
                    <span className="text-[11px] font-mono font-bold tabular-nums">
                      W{node.id.toString().padStart(2, '0')}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] font-bold mt-1 px-2 py-0.5 rounded-md text-center max-w-[132px] whitespace-nowrap overflow-hidden text-ellipsis shadow-xs border ${
                      isSelected
                        ? 'bg-cyan-600 text-white border-cyan-500'
                        : 'zorg-surface border-[var(--zorg-border-subtle)] text-[var(--zorg-text-secondary)]'
                    }`}
                  >
                    {isAr ? node.labelAr : node.labelEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right / Bottom Inspector for Selected World in Graph */}
        {selectedWorld && (
          <div
            data-testid="knowledge-inspector"
            className="w-full lg:w-96 shrink-0 lg:h-full border-t lg:border-t-0 lg:border-s border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-surface)] flex flex-col p-5 lg:overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--zorg-border-subtle)]">
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-cyan-500/10 border border-cyan-500/30 text-[var(--zorg-accent-cyan)] tabular-nums">
                World #{selectedWorld.id.toString().padStart(2, '0')}
              </span>
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-md bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] text-[var(--zorg-text-muted)]">
                {selectedWorld.difficulty}
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              <h2 className="text-base font-bold text-[var(--zorg-text-primary)] leading-snug">
                {isAr ? selectedWorld.titleAr : selectedWorld.titleEn}
              </h2>
              <p className="text-xs text-[var(--zorg-text-secondary)] leading-relaxed">
                {isAr ? selectedWorld.descriptionAr : selectedWorld.descriptionEn}
              </p>
            </div>

            {/* Core Concepts */}
            <div className="mt-5 space-y-2.5">
              <span className="text-xs font-bold text-[var(--zorg-text-secondary)] block">
                {isAr ? 'المفاهيم المحورية في هذا العالم' : 'Key Interactive Concepts'}
              </span>
              <div className="space-y-2">
                {selectedWorld.concepts.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] text-xs"
                  >
                    <span className="font-bold text-[var(--zorg-accent-cyan)] block mb-1">
                      {isAr ? c.nameAr : c.nameEn}
                    </span>
                    <p className="text-[11px] text-[var(--zorg-text-muted)] leading-relaxed">
                      {isAr ? c.briefAr : c.briefEn}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Launch Lab Action Button */}
            <div className="pt-6 mt-auto">
              <button
                type="button"
                onClick={() => {
                  setSelectedWorldId(selectedWorld.id);
                  const simType = selectedWorld.simulationType;
                  if (simType === 'range' || simType === 'cyber_range' || selectedWorld.id === 60) {
                    setActiveSimulation('range');
                  } else if (simType === 'crypto_pki') {
                    setActiveSimulation('crypto');
                  } else if (simType === 'windows_security') {
                    setActiveSimulation('threat_hunting');
                  } else if (simType === 'iam_auth') {
                    setActiveSimulation('active_directory');
                  } else if (simType) {
                    setActiveSimulation(simType as SimulationId);
                  } else {
                    setActiveSimulation('explorer');
                  }
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isAr ? 'تشغيل مختبر المحاكاة التفاعلي' : 'Launch Interactive Lab'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
