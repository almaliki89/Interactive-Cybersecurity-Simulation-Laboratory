import React, { useEffect, useMemo, useRef } from 'react';
import { ArrowRight, Check, Clock3, Eye, Lightbulb, RotateCcw, X } from 'lucide-react';
import { useSimulationStore } from '../../stores/simulationStore';
import { simulationRegistry } from '../../simulations/registry';
import { getLabGuide } from '../../data/labGuides';
import { useLabCompanionStore, getLabProgress } from '../../stores/labCompanionStore';

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export const LabCompanion: React.FC = () => {
  const language = useSimulationStore((state) => state.language);
  const activeSimulationId = useSimulationStore((state) => state.activeSimulationId);
  const isAr = language === 'ar';

  const isOpen = useLabCompanionStore((state) => state.isOpen);
  const completedSteps = useLabCompanionStore((state) => state.completedSteps);
  const close = useLabCompanionStore((state) => state.close);
  const toggleStep = useLabCompanionStore((state) => state.toggleStep);
  const resetLab = useLabCompanionStore((state) => state.resetLab);

  const guide = getLabGuide(activeSimulationId);
  const registration = simulationRegistry[activeSimulationId];
  const progress = useMemo(
    () => (guide ? getLabProgress(completedSteps, guide.labId, guide.steps.length) : null),
    [completedSteps, guide],
  );

  const panelRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!guide) return;
    const store = useLabCompanionStore.getState();
    const firstVisit = store.markVisited(guide.labId);
    if (firstVisit) {
      restoreFocusRef.current = document.activeElement as HTMLElement | null;
      store.open();
    }
  }, [guide?.labId]);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('lab-companion-open');
    const panel = panelRef.current;
    if (!restoreFocusRef.current || !panel?.contains(restoreFocusRef.current)) {
      restoreFocusRef.current = document.activeElement as HTMLElement | null;
    }
    const first = panel?.querySelector<HTMLElement>('[data-companion-initial-focus]');
    first?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.classList.remove('lab-companion-open');
      restoreFocusRef.current?.focus?.();
      restoreFocusRef.current = null;
    };
  }, [isOpen]);

  if (!guide || !registration) return null;
  if (!isOpen) return null;

  const title = isAr ? registration.nameAr : registration.nameEn;
  const domainLabel = registration.domain;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      close();
      return;
    }
    if (event.key !== 'Tab' || !panelRef.current) return;
    const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.offsetParent !== null || el === document.activeElement,
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="lab-companion" data-testid="lab-companion">
      <div className="lab-companion-backdrop" onClick={close} aria-hidden="true" />
      <div
        ref={panelRef}
        className="lab-companion-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lab-companion-title"
        aria-describedby="lab-companion-goal"
        dir={isAr ? 'rtl' : 'ltr'}
        onKeyDown={handleKeyDown}
      >
        <div className="lab-companion-head">
          <div className="lab-companion-eyebrow">
            <span>{isAr ? 'دليل المختبر' : 'LAB GUIDE'}</span>
            <span className="lab-companion-domain">{domainLabel}</span>
            <span className="lab-companion-time">
              <Clock3 size={13} aria-hidden="true" />
              {isAr ? `${guide.minutes} دقائق` : `${guide.minutes} min`}
            </span>
          </div>
          <p className="lab-companion-alt-label" lang={isAr ? 'en' : 'ar'}>
            {isAr ? 'Guide for this lab' : 'دليل المختبر'}
          </p>
          <h2 id="lab-companion-title">{title}</h2>
          <button
            type="button"
            className="lab-companion-close"
            onClick={close}
            data-testid="lab-companion-close"
            aria-label={isAr ? 'إغلاق الدليل' : 'Close guide'}
            data-companion-initial-focus
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="lab-companion-scroll">
          <p id="lab-companion-goal" className="lab-companion-goal">
            {isAr ? guide.goalAr : guide.goalEn}
          </p>

          <div
            className="lab-companion-progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={progress?.total ?? 0}
            aria-valuenow={progress?.completed ?? 0}
            aria-label={
              isAr
                ? `تقدم الخطوات: ${progress?.completed ?? 0} من ${progress?.total ?? 0}`
                : `Step progress: ${progress?.completed ?? 0} of ${progress?.total ?? 0}`
            }
            data-testid="lab-companion-progress"
          >
            <div className="lab-companion-progress-copy">
              <span>
                {isAr ? 'خطواتك في هذا المختبر' : 'Your progress in this lab'}
              </span>
              <strong dir="ltr">
                {progress?.completed ?? 0}/{progress?.total ?? 0}
              </strong>
            </div>
            <span className="lab-companion-progress-track">
              <i style={{ width: `${Math.round((progress?.ratio ?? 0) * 100)}%` }} />
            </span>
          </div>

          <ol className="lab-companion-steps">
            {guide.steps.map((step, index) => {
              const done = (completedSteps[guide.labId] ?? []).includes(step.id);
              return (
                <li key={step.id} className={done ? 'is-done' : ''}>
                  <label>
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => toggleStep(guide.labId, step.id)}
                      data-testid={`lab-step-${index + 1}`}
                    />
                    <span className="lab-companion-step-check" aria-hidden="true">
                      <Check size={13} />
                    </span>
                    <span className="lab-companion-step-copy">
                      <b>
                        <span className="lab-companion-step-number" dir="ltr">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        {isAr ? step.titleAr : step.titleEn}
                      </b>
                      <small>{isAr ? step.detailAr : step.detailEn}</small>
                    </span>
                  </label>
                </li>
              );
            })}
          </ol>

          <section className="lab-companion-watch" aria-labelledby="lab-companion-watch-title">
            <h3 id="lab-companion-watch-title">
              <Eye size={14} aria-hidden="true" />
              {isAr ? 'ماذا تراقب' : 'What to watch for'}
            </h3>
            <ul>
              {(isAr ? guide.watchAr : guide.watchEn).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <aside className="lab-companion-tip">
            <Lightbulb size={15} aria-hidden="true" />
            <p>{isAr ? guide.tipAr : guide.tipEn}</p>
          </aside>
        </div>

        <div className="lab-companion-foot">
          <button
            type="button"
            className="lab-companion-reset"
            onClick={() => resetLab(guide.labId)}
            disabled={!progress || progress.completed === 0}
          >
            <RotateCcw size={14} aria-hidden="true" />
            {isAr ? 'إعادة ضبط الخطوات' : 'Reset steps'}
          </button>
          <button type="button" className="lab-companion-done" onClick={close}>
            {isAr ? 'العودة إلى المحاكاة' : 'Back to the simulation'}
            <ArrowRight size={15} className={isAr ? 'rotate-180' : ''} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
