import React, { useState, useEffect } from 'react';
import { useSimulationStore } from '../../../stores/simulationStore';
import { useForensicsStore } from '../../../stores/forensicsStore';
import { ForensicsCaseHeader } from './ForensicsCaseHeader';
import { ForensicsPhaseNavigator } from './ForensicsPhaseNavigator';
import { ForensicsEvidenceBoard } from './ForensicsEvidenceBoard';
import { ForensicsEvidenceInspector } from './ForensicsEvidenceInspector';
import { ForensicsTechnicalDrawer } from './ForensicsTechnicalDrawer';
import { LabShellBar } from '../../../components/ui/LabShellBar';
import { PanelBottom, Database, Search, Menu, X } from 'lucide-react';

export const ForensicsCaseWorkspace: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const language = useSimulationStore((s) => s.language);
  const isAr = language === 'ar';
  
  // Desktop sidebar states
  const [isEvidenceBoardVisible, setEvidenceBoardVisible] = useState(true);
  const [isInspectorVisible, setInspectorVisible] = useState(true);
  
  // Separate Mobile Drawer States (Default Closed, mutual exclusion to prevent stacking)
  const [isMobileNavigatorOpen, setMobileNavigatorOpen] = useState(false);
  const [isMobileEvidenceOpen, setMobileEvidenceOpen] = useState(false);
  const [isMobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  const [isMobileTechOpen, setMobileTechOpen] = useState(false);
  
  const selectedEvidenceId = useForensicsStore((s) => s.selectedEvidenceId);

  // Auto-show inspector when evidence is selected
  useEffect(() => {
    if (selectedEvidenceId) {
      setInspectorVisible(true);
      setMobileInspectorOpen(true);
      setMobileNavigatorOpen(false);
      setMobileEvidenceOpen(false);
      setMobileTechOpen(false);
    }
  }, [selectedEvidenceId]);

  // Accessibility: Escape key dismisses open mobile drawers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileNavigatorOpen(false);
        setMobileEvidenceOpen(false);
        setMobileInspectorOpen(false);
        setMobileTechOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleMobileNavigator = () => {
    setMobileNavigatorOpen(!isMobileNavigatorOpen);
    setMobileEvidenceOpen(false);
    setMobileInspectorOpen(false);
    setMobileTechOpen(false);
  };

  const toggleMobileEvidence = () => {
    setMobileEvidenceOpen(!isMobileEvidenceOpen);
    setMobileNavigatorOpen(false);
    setMobileInspectorOpen(false);
    setMobileTechOpen(false);
  };

  const toggleMobileInspector = () => {
    setMobileInspectorOpen(!isMobileInspectorOpen);
    setMobileNavigatorOpen(false);
    setMobileEvidenceOpen(false);
    setMobileTechOpen(false);
  };

  const toggleMobileTech = () => {
    setMobileTechOpen(!isMobileTechOpen);
    setMobileNavigatorOpen(false);
    setMobileEvidenceOpen(false);
    setMobileInspectorOpen(false);
  };

  return (
    <div data-testid="forensics-workspace" className="flex-1 flex flex-col h-full overflow-hidden zorg-canvas select-none">
      {/* 1. Header */}
      <ForensicsCaseHeader />

      {/* 2. Unified Toolbar (Controls for Panels & Drawers) */}
      <LabShellBar
        title={isAr ? 'أدوات الفحص والأدلة' : 'Forensic Tools'}
        centerSlot={
          <div className="flex items-center gap-2">
            <button
              onClick={toggleMobileNavigator}
              data-testid="toggle-navigator-btn"
              className={`sm:hidden p-2 rounded-lg transition-colors cursor-pointer ${
                isMobileNavigatorOpen
                  ? 'bg-cyan-500/12 text-cyan-600 dark:text-cyan-400'
                  : 'bg-[var(--zorg-bg-elevated)] text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)]'
              }`}
              title={isAr ? 'قائمة المراحل' : 'Toggle Phases'}
              aria-label={isAr ? 'قائمة المراحل' : 'Toggle Phases'}
            >
              <Menu className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={toggleMobileEvidence}
              data-testid="toggle-evidence-btn"
              className={`p-2 rounded-lg transition-colors cursor-pointer ${
                isMobileEvidenceOpen || isEvidenceBoardVisible
                  ? 'bg-cyan-500/12 text-cyan-600 dark:text-cyan-400'
                  : 'bg-[var(--zorg-bg-elevated)] text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)]'
              }`}
              title={isAr ? 'تبديل لوحة الأدلة' : 'Toggle Evidence Board'}
              aria-label={isAr ? 'تبديل لوحة الأدلة' : 'Toggle Evidence Board'}
            >
              <Database className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={toggleMobileInspector}
              data-testid="toggle-inspector-btn"
              className={`p-2 rounded-lg transition-colors cursor-pointer ${
                isMobileInspectorOpen || isInspectorVisible
                  ? 'bg-cyan-500/12 text-cyan-600 dark:text-cyan-400'
                  : 'bg-[var(--zorg-bg-elevated)] text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)]'
              }`}
              title={isAr ? 'تبديل المعاين' : 'Toggle Inspector'}
              aria-label={isAr ? 'تبديل المعاين' : 'Toggle Inspector'}
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </div>
        }
        rightSlot={
          <button
            onClick={toggleMobileTech}
            data-testid="toggle-tech-btn"
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isMobileTechOpen
                ? 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400'
                : 'bg-[var(--zorg-bg-elevated)] text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)]'
            }`}
            aria-label={isAr ? 'البيانات التقنية' : 'Technical Telemetry'}
          >
            <PanelBottom className="w-3.5 h-3.5" />
            <span className="text-[11px] font-semibold">
              {isAr ? 'البيانات التقنية' : 'Technical Data'}
            </span>
          </button>
        }
      />

      {/* 3. Main Body */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left: Navigator (Desktop) */}
        <div className="hidden sm:block">
          <ForensicsPhaseNavigator />
        </div>

        {/* Mobile Navigator Drawer Overlay */}
        {isMobileNavigatorOpen && (
          <div data-testid="mobile-navigator-drawer" className="absolute inset-0 z-40 bg-slate-950/75 backdrop-blur-xs flex sm:hidden">
            <div className="w-64 max-w-[calc(100vw-3rem)] bg-[var(--zorg-bg-surface)] h-full border-e border-[var(--zorg-border-subtle)] flex flex-col relative animate-in slide-in-from-left rtl:slide-in-from-right duration-200">
              <button 
                onClick={() => setMobileNavigatorOpen(false)}
                className="absolute top-3 right-3 rtl:right-auto rtl:left-3 p-1.5 rounded-lg text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)]"
                aria-label="Close Navigator"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex-1 overflow-y-auto pt-6">
                <ForensicsPhaseNavigator />
              </div>
            </div>
            <div className="flex-1" onClick={() => setMobileNavigatorOpen(false)} />
          </div>
        )}

        {/* Left-ish: Evidence Board (Collapsible Desktop / Drawer Mobile) */}
        {isEvidenceBoardVisible && (
          <div className="w-72 shrink-0 border-e border-[var(--zorg-border-subtle)] transition-all hidden md:block">
             <ForensicsEvidenceBoard />
          </div>
        )}

        {/* Mobile Evidence Drawer Overlay */}
        {isMobileEvidenceOpen && (
          <div data-testid="mobile-evidence-drawer" className="absolute inset-0 z-40 bg-slate-950/75 backdrop-blur-xs flex md:hidden">
            <div className="w-72 max-w-[calc(100vw-3rem)] bg-[var(--zorg-bg-surface)] h-full border-e border-[var(--zorg-border-subtle)] flex flex-col relative animate-in slide-in-from-left rtl:slide-in-from-right duration-200">
              <button 
                onClick={() => setMobileEvidenceOpen(false)}
                data-testid="close-evidence-drawer-btn"
                className="absolute top-3 right-3 rtl:right-auto rtl:left-3 p-1.5 rounded-lg text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)] z-10"
                aria-label="Close Evidence Board"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex-1 overflow-y-auto pt-6">
                <ForensicsEvidenceBoard />
              </div>
            </div>
            <div className="flex-1" onClick={() => setMobileEvidenceOpen(false)} />
          </div>
        )}

        {/* Center: Content Workspace */}
        <div className="flex-1 min-w-0 flex flex-col bg-[var(--zorg-bg-canvas)] overflow-hidden relative">
           {children}
        </div>

        {/* Right: Inspector (Collapsible Desktop) */}
        {isInspectorVisible && (
          <div className="w-80 shrink-0 hidden lg:block border-s border-[var(--zorg-border-subtle)]">
             <ForensicsEvidenceInspector />
          </div>
        )}

        {/* Mobile/Tablet Inspector Drawer Overlay */}
        {isMobileInspectorOpen && (
          <div data-testid="mobile-inspector-drawer" className="absolute inset-0 z-40 bg-slate-950/75 backdrop-blur-xs flex lg:hidden justify-end rtl:justify-start">
            <div className="flex-1" onClick={() => setMobileInspectorOpen(false)} />
            <div className="w-80 max-w-[calc(100vw-3rem)] bg-[var(--zorg-bg-surface)] h-full border-s border-[var(--zorg-border-subtle)] flex flex-col relative animate-in slide-in-from-right rtl:slide-in-from-left duration-200">
              <button 
                onClick={() => setMobileInspectorOpen(false)}
                className="absolute top-3 left-3 rtl:left-auto rtl:right-3 p-1.5 rounded-lg text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)] z-10"
                aria-label="Close Inspector"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex-1 overflow-y-auto pt-6">
                <ForensicsEvidenceInspector />
              </div>
            </div>
          </div>
        )}

        {/* Bottom Technical Drawer Overlay */}
        <ForensicsTechnicalDrawer isOpen={isMobileTechOpen} onClose={() => setMobileTechOpen(false)} />
      </div>
    </div>
  );
};
