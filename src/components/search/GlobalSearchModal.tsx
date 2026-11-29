import React, { useEffect, useRef } from 'react';
import { useSimulationStore, SimulationId } from '../../stores/simulationStore';
import { useDevSecOpsStore } from '../../stores/devSecOpsStore';
import { WORLDS_REGISTRY } from '../../data/universeData';
import { GLOSSARY_TERMS } from '../../data/glossaryData';
import { CURRICULUM_LESSONS } from '../../data/curriculumData';
import { globalSimulationRuntime } from '../../engine/runtime/SimulationRuntime';
import {
  Search,
  X,
  Shield,
  Activity,
  Compass,
  BookOpen,
  Play,
  Pause,
  StepForward,
  RotateCcw,
  Languages,
  Sliders,
  BarChart3,
  CheckCircle2,
} from 'lucide-react';

export const GlobalSearchModal: React.FC = () => {
  const isSearchOpen = useSimulationStore((s) => s.isSearchOpen);
  const setIsSearchOpen = useSimulationStore((s) => s.setIsSearchOpen);
  const searchQuery = useSimulationStore((s) => s.searchQuery);
  const setSearchQuery = useSimulationStore((s) => s.setSearchQuery);
  const language = useSimulationStore((s) => s.language);
  const setLanguage = useSimulationStore((s) => s.setLanguage);
  const mode = useSimulationStore((s) => s.mode);
  const setMode = useSimulationStore((s) => s.setMode);
  const setActiveSimulation = useSimulationStore((s) => s.setActiveSimulation);
  const setSelectedWorldId = useSimulationStore((s) => s.setSelectedWorldId);
  const setActiveLessonId = useSimulationStore((s) => s.setActiveLessonId);
  const completedLessons = useSimulationStore((s) => s.completedLessons);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(!isSearchOpen);
      } else if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isSearchOpen]);

  if (!isSearchOpen) return null;

  const isAr = language === 'ar';
  const query = searchQuery.toLowerCase().trim();

  // Filter Worlds
  const matchingWorlds = Object.values(WORLDS_REGISTRY)
    .filter((w) => {
      if (!query) return true;
      return (
        w.titleAr.toLowerCase().includes(query) ||
        w.titleEn.toLowerCase().includes(query) ||
        w.descriptionAr.toLowerCase().includes(query) ||
        w.descriptionEn.toLowerCase().includes(query) ||
        w.concepts.some(
          (c) =>
            c.nameAr.toLowerCase().includes(query) ||
            c.nameEn.toLowerCase().includes(query)
        )
      );
    })
    .slice(0, 5);

  // Filter Curriculum Lessons
  const matchingLessons = Object.values(CURRICULUM_LESSONS)
    .filter((lesson) => {
      if (!query) return true;
      return (
        lesson.titleAr.toLowerCase().includes(query) ||
        lesson.titleEn.toLowerCase().includes(query) ||
        lesson.whyItMattersAr.toLowerCase().includes(query) ||
        lesson.whyItMattersEn.toLowerCase().includes(query) ||
        lesson.id.toLowerCase().includes(query)
      );
    })
    .slice(0, query ? 5 : 3);

  // Filter Glossary Terms
  const matchingTerms = GLOSSARY_TERMS.filter((t) => {
    if (!query) return false;
    return (
      t.termAr.toLowerCase().includes(query) ||
      t.termEn.toLowerCase().includes(query) ||
      t.definitionAr.toLowerCase().includes(query) ||
      t.definitionEn.toLowerCase().includes(query)
    );
  }).slice(0, 3);

  const commandsList = [
    {
      id: 'open_reports',
      icon: BarChart3,
      labelAr: 'فتح التقارير وتحليل التقدم (Reports & Analytics)',
      labelEn: 'Open Reports & Analytics',
      action: () => setActiveSimulation('reports'),
    },
    {
      id: 'open_knowledge',
      icon: Compass,
      labelAr: 'فتح خارطة المعرفة السيبرانية (Knowledge Graph)',
      labelEn: 'Open Knowledge Graph',
      action: () => setActiveSimulation('knowledge'),
    },
    {
      id: 'open_range',
      icon: Compass,
      labelAr: 'فتح الميدان الشامل (Cyber Range)',
      labelEn: 'Enter Cyber Range [World 60]',
      action: () => setActiveSimulation('range'),
    },
    {
      id: 'open_soc',
      icon: Activity,
      labelAr: 'فتح مركز مراقبة العمليات SOC',
      labelEn: 'Switch to SOC Station',
      action: () => setActiveSimulation('siem'),
    },
    {
      id: 'open_forensics',
      icon: Shield,
      labelAr: 'فتح معمل التحقيق الجنائي الرقمي',
      labelEn: 'Enter Forensics Lab',
      action: () => setActiveSimulation('forensics'),
    },
    {
      id: 'open_devsecops_master',
      icon: Shield,
      labelAr: 'التحدي الشامل لـ DevSecOps',
      labelEn: 'Launch DevSecOps Master Challenge',
      action: () => {
        setActiveSimulation('devsecops');
        useDevSecOpsStore.getState().setActiveTab('master');
      },
    },
    {
      id: 'reset_sim',
      icon: RotateCcw,
      labelAr: 'إعادة ضبط المحاكاة الحالية',
      labelEn: 'Hot Reset Runtime',
      action: () => globalSimulationRuntime.reset(),
    },
    {
      id: 'pause_sim',
      icon: Pause,
      labelAr: 'إيقاف المحاكاة مؤقتاً',
      labelEn: 'Pause Execution Flow',
      action: () => globalSimulationRuntime.pause(),
    },
    {
      id: 'resume_sim',
      icon: Play,
      labelAr: 'استئناف تشغيل المحاكاة',
      labelEn: 'Resume Execution Flow',
      action: () => globalSimulationRuntime.resume(),
    },
    {
      id: 'step_sim',
      icon: StepForward,
      labelAr: 'تقدم خطوة واحدة',
      labelEn: 'Step Forward [150ms]',
      action: () => globalSimulationRuntime.step(150),
    },
    {
      id: 'toggle_lang',
      icon: Languages,
      labelAr: 'تبديل اللغة (English / العربية)',
      labelEn: 'Toggle Interface Language',
      action: () => setLanguage(language === 'ar' ? 'en' : 'ar'),
    },
    {
      id: 'toggle_mode',
      icon: Sliders,
      labelAr: 'تبديل الوضع (موجّه / استكشاف حر)',
      labelEn: 'Toggle Operation Mode',
      action: () => setMode(mode === 'guided' ? 'sandbox' : 'guided'),
    },
  ];

  const matchingCommands = commandsList.filter((cmd) => {
    if (!query) return true;
    return (
      cmd.labelEn.toLowerCase().includes(query) ||
      cmd.labelAr.toLowerCase().includes(query) ||
      cmd.id.toLowerCase().includes(query)
    );
  });

  const handleSelectWorld = (worldId: number) => {
    setSelectedWorldId(worldId);
    const world = WORLDS_REGISTRY[worldId];
    if (world) {
      const simType = world.simulationType;
      if (simType === 'range' || simType === 'cyber_range' || worldId === 60) {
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
    } else {
      setActiveSimulation('explorer');
    }
    setIsSearchOpen(false);
  };

  const handleSelectLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    setActiveSimulation('lesson');
    setIsSearchOpen(false);
  };

  const hasAnyResults =
    matchingCommands.length > 0 ||
    matchingLessons.length > 0 ||
    matchingWorlds.length > 0 ||
    matchingTerms.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-slate-950/65 dark:bg-slate-950/80 backdrop-blur-sm"
      onClick={() => setIsSearchOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        data-testid="global-search-modal"
        className="w-full max-w-2xl zorg-surface border border-[var(--zorg-border-strong)] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="p-4 border-b border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] flex items-center gap-3">
          <Search className="w-5 h-5 text-[var(--zorg-accent-cyan)] shrink-0" />
          <input
            ref={inputRef}
            data-testid="global-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isAr
                ? 'اكتب أمراً أو ابحث عن درس، مختبر، أو مفهوم سيبراني...'
                : 'Search lessons, labs, glossary terms, or run a command...'
            }
            className="w-full bg-transparent border-0 text-[var(--zorg-text-primary)] placeholder:text-[var(--zorg-text-muted)] text-sm focus:outline-none focus:ring-0"
          />
          <div className="flex items-center gap-1.5 shrink-0">
            <kbd className="hidden sm:flex h-5 px-1.5 items-center rounded bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] text-[10px] font-mono text-[var(--zorg-text-muted)]">
              ESC
            </kbd>
            <button
              type="button"
              onClick={() => setIsSearchOpen(false)}
              className="p-1.5 rounded-lg hover:bg-[var(--zorg-bg-surface)] text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)] transition-colors cursor-pointer"
              aria-label="Close search"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Results Container */}
        <div className="flex-1 overflow-y-auto p-2.5 space-y-4">
          {!hasAnyResults && (
            <div className="py-10 text-center text-xs text-[var(--zorg-text-muted)]">
              {isAr ? 'لم يتم العثور على نتائج مطابقة.' : 'No matching commands, lessons, labs, or glossary terms.'}
            </div>
          )}

          {/* Quick Shortcuts / Commands Section */}
          {matchingCommands.length > 0 && (
            <div>
              <span className="px-3 py-1 text-[11px] font-bold text-[var(--zorg-text-muted)] block">
                {isAr ? 'الأوامر والعمليات الفورية' : 'Quick Commands'}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 px-1">
                {matchingCommands.map((cmd) => {
                  const CmdIcon = cmd.icon;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      data-testid={`search-cmd-${cmd.id}`}
                      onClick={() => {
                        cmd.action();
                        setIsSearchOpen(false);
                      }}
                      className="p-2.5 rounded-lg border border-transparent hover:border-cyan-500/35 hover:bg-cyan-500/8 flex items-center gap-3 text-start transition-colors group cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] group-hover:border-cyan-500/40 text-[var(--zorg-text-muted)] group-hover:text-[var(--zorg-accent-cyan)] flex items-center justify-center shrink-0 transition-colors">
                        <CmdIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-semibold text-[var(--zorg-text-primary)] block truncate">
                          {isAr ? cmd.labelAr : cmd.labelEn}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Matching Curriculum Lessons */}
          {matchingLessons.length > 0 && (
            <div>
              <span className="px-3 py-1 text-[11px] font-bold text-[var(--zorg-text-muted)] block">
                {isAr ? `الدروس التأسيسية (${matchingLessons.length})` : `Curriculum Lessons (${matchingLessons.length})`}
              </span>
              <div className="space-y-1 px-1">
                {matchingLessons.map((lesson) => {
                  const isDone = completedLessons.includes(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      data-testid={`search-lesson-${lesson.id}`}
                      onClick={() => handleSelectLesson(lesson.id)}
                      className="w-full p-2.5 rounded-lg border border-transparent hover:border-emerald-500/35 hover:bg-emerald-500/8 flex items-center justify-between gap-3 text-start transition-colors group cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] text-emerald-500 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <BookOpen className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-[var(--zorg-text-primary)] block truncate">
                            {isAr ? lesson.titleAr : lesson.titleEn}
                          </span>
                          <span className="text-[11px] text-[var(--zorg-text-muted)] truncate block mt-0.5">
                            {isAr ? lesson.whyItMattersAr : lesson.whyItMattersEn}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] text-[var(--zorg-text-muted)] shrink-0 tabular-nums">
                        {isAr ? `المرحلة ${lesson.milestoneId}` : `Stage ${lesson.milestoneId}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Matching Worlds */}
          {matchingWorlds.length > 0 && (
            <div>
              <span className="px-3 py-1 text-[11px] font-bold text-[var(--zorg-text-muted)] block">
                {isAr ? `المختبرات والعوالم (${matchingWorlds.length})` : `Labs & Worlds (${matchingWorlds.length})`}
              </span>
              <div className="space-y-1 px-1">
                {matchingWorlds.map((world) => (
                  <button
                    key={world.id}
                    type="button"
                    onClick={() => handleSelectWorld(world.id)}
                    className="w-full p-2.5 rounded-lg border border-transparent hover:border-cyan-500/35 hover:bg-cyan-500/8 flex items-center justify-between gap-3 text-start transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-[11px] font-mono font-bold px-2 py-1 rounded bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] text-[var(--zorg-accent-cyan)] tabular-nums shrink-0">
                        W{world.id.toString().padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-[var(--zorg-text-primary)] block truncate">
                          {isAr ? world.titleAr : world.titleEn}
                        </span>
                        <span className="text-[11px] text-[var(--zorg-text-muted)] truncate block mt-0.5">
                          {isAr ? world.subtitleAr : world.subtitleEn}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] text-[var(--zorg-text-muted)] shrink-0">
                      {world.difficulty}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Matching Glossary Terms */}
          {matchingTerms.length > 0 && (
            <div>
              <span className="px-3 py-1 text-[11px] font-bold text-[var(--zorg-text-muted)] block">
                {isAr ? `المصطلحات المعجمية (${matchingTerms.length})` : `Glossary Terms (${matchingTerms.length})`}
              </span>
              <div className="space-y-1 px-1">
                {matchingTerms.map((term) => (
                  <button
                    key={term.id}
                    type="button"
                    onClick={() => handleSelectWorld(term.relatedWorldId)}
                    className="w-full p-3 rounded-lg border border-transparent hover:border-indigo-500/35 hover:bg-indigo-500/8 text-start transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-indigo-500 dark:text-indigo-300">
                        {isAr ? term.termAr : term.termEn}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] text-[var(--zorg-text-muted)]">
                        {term.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--zorg-text-secondary)] leading-relaxed line-clamp-2">
                      {isAr ? term.definitionAr : term.definitionEn}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-[var(--zorg-bg-elevated)] border-t border-[var(--zorg-border-subtle)] flex items-center justify-between text-[11px] font-mono text-[var(--zorg-text-muted)] tabular-nums">
          <div className="flex items-center gap-3">
            <span>60 Worlds Active</span>
            <span>·</span>
            <span>ZORG Platform</span>
          </div>
          <span className="text-[var(--zorg-accent-cyan)] font-semibold">READY</span>
        </div>
      </div>
    </div>
  );
};
