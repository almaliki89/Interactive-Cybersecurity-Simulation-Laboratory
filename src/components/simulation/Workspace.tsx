import React, { useState } from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import { Timeline } from './Timeline';
import { Inspector } from './Inspector';
import { ChallengePanel } from '../challenges/ChallengePanel';
import { Challenge } from '../../types/simulation';
import { LabShellBar } from '../ui/LabShellBar';
import { PanelLeft, PanelRight, Eye, Activity, HelpCircle, Sparkles, X } from 'lucide-react';

interface WorkspaceProps {
  title: string;
  subtitle?: string;
  domainName?: string;
  challenge?: Challenge;
  onValidateChallenge?: () => { success: boolean; message: string };
  onRestart?: () => void;
  onBackToHub?: () => void;
  onStep?: () => void;
  controlDeck?: React.ReactNode;
  children: React.ReactNode;
}

export const Workspace: React.FC<WorkspaceProps> = ({
  title,
  domainName,
  challenge,
  onValidateChallenge,
  onRestart,
  onBackToHub,
  onStep,
  controlDeck,
  children,
}) => {
  const language = useSimulationStore((s) => s.language);
  const setActiveSimulation = useSimulationStore((s) => s.setActiveSimulation);
  const activeWorkspaceLayer = useSimulationStore((s) => s.activeWorkspaceLayer);
  const setActiveWorkspaceLayer = useSimulationStore((s) => s.setActiveWorkspaceLayer);
  const followedPacketId = useSimulationStore((s) => s.followedPacketId);
  const setFollowedPacketId = useSimulationStore((s) => s.setFollowedPacketId);
  const tracedEventId = useSimulationStore((s) => s.tracedEventId);
  const setTracedEventId = useSimulationStore((s) => s.setTracedEventId);
  const explanationState = useSimulationStore((s) => s.explanationState);
  const setExplanation = useSimulationStore((s) => s.setExplanation);
  const whatChanged = useSimulationStore((s) => s.whatChanged);
  const setWhatChanged = useSimulationStore((s) => s.setWhatChanged);
  const selectedEntity = useSimulationStore((s) => s.selectedEntity);

  const [leftOpen, setLeftOpen] = useState(!!challenge && typeof window !== 'undefined' && window.innerWidth >= 1024);
  const [rightOpen, setRightOpen] = useState(!!selectedEntity);

  const selectedEntityId = selectedEntity?.id;
  const challengeId = challenge?.id;

  React.useEffect(() => {
    if (selectedEntityId) {
      setRightOpen(true);
    }
  }, [selectedEntityId]);

  React.useEffect(() => {
    if (challengeId && typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setLeftOpen(true);
    }
  }, [challengeId]);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLeftOpen(false);
        setRightOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const layers: Array<{
    id: 'network' | 'application' | 'identity' | 'security' | 'logs' | 'infrastructure';
    nameAr: string;
    nameEn: string;
  }> = [
    { id: 'network', nameAr: 'الشبكة', nameEn: 'Network' },
    { id: 'application', nameAr: 'التطبيقات', nameEn: 'Application' },
    { id: 'identity', nameAr: 'الهوية', nameEn: 'Identity' },
    { id: 'security', nameAr: 'الأمان', nameEn: 'Security' },
    { id: 'logs', nameAr: 'السجلات', nameEn: 'Logs' },
    { id: 'infrastructure', nameAr: 'البنية', nameEn: 'Infra' },
  ];

  const handleBackToHub = onBackToHub || (() => setActiveSimulation('explorer'));
  const isAr = language === 'ar';

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden zorg-canvas select-none font-sans">
      {/* Unified Lab Shell Bar */}
      <LabShellBar
        title={domainName || title}
        onBack={handleBackToHub}
        backLabel={isAr ? 'الكون السيبراني' : 'Hub'}
        backTitle={isAr ? 'العودة إلى الكون السيبراني والمختبرات' : 'Return to Universe Hub'}
        backTestId="workspace-back-to-hub-btn"
        tabs={layers.map((l) => ({
          id: l.id,
          label: isAr ? l.nameAr : l.nameEn,
        }))}
        activeTabId={activeWorkspaceLayer}
        onSelectTab={(id) => setActiveWorkspaceLayer(id as typeof activeWorkspaceLayer)}
        rightSlot={
          <>
            {challenge && (
              <button
                onClick={() => setLeftOpen((prev) => !prev)}
                aria-label={isAr ? 'الأهداف والمتطلبات' : 'Objectives and requirements'}
                aria-expanded={leftOpen}
                aria-controls="workspace-objectives-panel"
                data-testid="workspace-objectives-toggle"
                className={`h-7 px-2.5 rounded-lg border transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
                  leftOpen
                    ? 'bg-cyan-500/12 border-cyan-500/40 text-cyan-500 dark:text-cyan-300'
                    : 'bg-[var(--zorg-bg-elevated)] border-[var(--zorg-border-subtle)] text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)]'
                }`}
              >
                <PanelLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isAr ? 'الأهداف' : 'Objectives'}</span>
              </button>
            )}

            <button
              onClick={() => setRightOpen((prev) => !prev)}
              aria-label={isAr ? 'المعاين السياقي' : 'Context inspector'}
              aria-expanded={rightOpen}
              aria-controls="workspace-inspector-panel"
              data-testid="workspace-inspector-toggle"
              className={`h-7 px-2.5 rounded-lg border transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
                rightOpen
                  ? 'bg-cyan-500/12 border-cyan-500/40 text-cyan-500 dark:text-cyan-300'
                  : 'bg-[var(--zorg-bg-elevated)] border-[var(--zorg-border-subtle)] text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)]'
              }`}
            >
              <PanelRight className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isAr ? 'المعاين' : 'Inspector'}</span>
            </button>
          </>
        }
      />

      {/* Signature Active Context Banners (Only visible when an interactive inspection/diff is active) */}
      {(followedPacketId ||
        tracedEventId ||
        (explanationState && explanationState.visible) ||
        (whatChanged && whatChanged.visible)) && (
        <div className="bg-[var(--zorg-bg-elevated)] border-b border-[var(--zorg-border-subtle)] px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs z-10 shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            {followedPacketId && (
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/30 text-cyan-600 dark:text-cyan-300 font-mono text-[11px]">
                <Eye className="w-3 h-3" />
                <span>{isAr ? `تتبع الحزمة [${followedPacketId}]` : `Following Packet [${followedPacketId}]`}</span>
                <button
                  onClick={() => setFollowedPacketId(null)}
                  className="hover:opacity-75 font-bold ms-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            {tracedEventId && (
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/30 text-indigo-600 dark:text-indigo-300 font-mono text-[11px]">
                <Activity className="w-3 h-3" />
                <span>{isAr ? `تتبع الحدث [${tracedEventId}]` : `Tracing Event [${tracedEventId}]`}</span>
                <button
                  onClick={() => setTracedEventId(null)}
                  className="hover:opacity-75 font-bold ms-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            {explanationState && explanationState.visible && (
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-200 text-[11px]">
                <HelpCircle className="w-3 h-3 shrink-0" />
                <span className="font-bold font-mono">[{explanationState.title}]:</span>
                <span>{explanationState.reason}</span>
                <button
                  onClick={() => setExplanation(null)}
                  className="hover:opacity-75 font-bold ms-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            {whatChanged && whatChanged.visible && (
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] text-[var(--zorg-text-primary)] text-[11px]">
                <Sparkles className="w-3 h-3 text-cyan-500 dark:text-cyan-400 shrink-0" />
                <span className="font-bold text-cyan-500 dark:text-cyan-400">
                  {isAr ? 'ماذا تغير؟' : 'What Changed:'}
                </span>
                <span>{whatChanged.after}</span>
                <button
                  onClick={() => setWhatChanged(null)}
                  className="text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)] font-bold ms-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main 3-Pane Body */}
      <div className="flex-1 flex overflow-hidden relative">
        {challenge && leftOpen && (
          <>
            <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={() => setLeftOpen(false)} />
            <div id="workspace-objectives-panel" className="absolute left-0 rtl:left-auto rtl:right-0 lg:static lg:inset-auto z-40 lg:z-20 h-full bg-[var(--zorg-bg-surface)] border-e border-[var(--zorg-border-subtle)] shadow-2xl lg:shadow-none w-80 max-w-[calc(100vw-3rem)] shrink-0">
              <div className="flex items-center justify-between p-2.5 border-b border-[var(--zorg-border-subtle)] lg:hidden">
                <span className="text-xs font-bold text-[var(--zorg-text-primary)]">
                  {isAr ? 'الأهداف والمتطلبات' : 'Challenge Objectives'}
                </span>
                <button
                  onClick={() => setLeftOpen(false)}
                  className="p-1 rounded bg-[var(--zorg-bg-elevated)] text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)]"
                  aria-label="Close Objectives"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ChallengePanel challenge={challenge} onValidate={onValidateChallenge} />
            </div>
          </>
        )}

        {/* Center Interactive Stage & Control Deck */}
        <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0 zorg-canvas">
          <div className="flex-1 relative overflow-hidden flex flex-col">{children}</div>

          {controlDeck && (
            <div className="border-t border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-surface)] p-2.5 shrink-0 relative z-30">
              {controlDeck}
            </div>
          )}
        </div>

        {/* Right Inspector Drawer */}
        {rightOpen && (
          <>
            <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={() => setRightOpen(false)} />
            <div id="workspace-inspector-panel" className="absolute right-0 rtl:right-auto rtl:left-0 lg:static z-40 lg:z-20 h-full bg-[var(--zorg-bg-surface)] border-s border-[var(--zorg-border-subtle)] shadow-2xl lg:shadow-none w-80 max-w-[calc(100vw-3rem)] shrink-0">
              <div className="flex items-center justify-between p-2.5 border-b border-[var(--zorg-border-subtle)] lg:hidden">
                <span className="text-xs font-bold text-[var(--zorg-text-primary)]">
                  {isAr ? 'فاحص المكونات' : 'Object Inspector'}
                </span>
                <button
                  onClick={() => setRightOpen(false)}
                  className="p-1 rounded bg-[var(--zorg-bg-elevated)] text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)]"
                  aria-label="Close Inspector"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <Inspector />
            </div>
          </>
        )}
      </div>

      {/* Bottom Timeline & Virtual Clock */}
      <Timeline onRestart={onRestart} onStep={onStep} />
    </div>
  );
};
