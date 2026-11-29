import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';

export interface LabShellTab {
  id: string;
  label: string;
}

interface LabShellBarProps {
  title: string;
  subtitle?: string;
  icon?: React.ComponentType<{ className?: string }>;
  onBack?: () => void;
  backLabel?: string;
  backTitle?: string;
  backTestId?: string;
  tabs?: LabShellTab[];
  activeTabId?: string;
  onSelectTab?: (id: string) => void;
  centerSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  barTestId?: string;
}

export const LabShellBar: React.FC<LabShellBarProps> = ({
  title,
  subtitle,
  icon: Icon,
  onBack,
  backLabel,
  backTitle,
  backTestId,
  tabs,
  activeTabId,
  onSelectTab,
  centerSlot,
  rightSlot,
  barTestId,
}) => {
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const [hasOverflow, setHasOverflow] = useState(false);

  const checkOverflow = useCallback(() => {
    const el = tabsContainerRef.current;
    if (!el) {
      setHasOverflow(false);
      return;
    }
    setHasOverflow(el.scrollWidth > el.clientWidth + 4);
  }, []);

  useEffect(() => {
    checkOverflow();
    if (typeof ResizeObserver === 'undefined' || !tabsContainerRef.current) {
      return;
    }
    const observer = new ResizeObserver(() => checkOverflow());
    observer.observe(tabsContainerRef.current);
    return () => observer.disconnect();
  }, [checkOverflow, tabs?.length]);

  const scrollTabs = (direction: 'left' | 'right') => {
    const el = tabsContainerRef.current;
    if (!el || typeof el.scrollBy !== 'function') return;
    el.scrollBy({ left: direction === 'left' ? -200 : 200, behavior: 'smooth' });
  };

  return (
    <div
      data-testid={barTestId}
      className="h-11 border-b border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-surface)] px-3 sm:px-4 flex items-center justify-between gap-3 shrink-0 z-20 overflow-x-auto no-scrollbar transition-colors duration-200"
    >
      {/* Left / Start: Back & Lab Context Identity */}
      <div className="flex items-center gap-2.5 min-w-0 shrink-0">
        {onBack && (
          <button
            onClick={onBack}
            data-testid={backTestId}
            title={backTitle || backLabel}
            className="h-7 px-2.5 rounded-lg border border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] text-xs font-semibold text-[var(--zorg-text-secondary)] hover:text-[var(--zorg-accent-cyan)] hover:border-cyan-500/40 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180 shrink-0" />
            {backLabel && <span>{backLabel}</span>}
          </button>
        )}

        {onBack && <div className="h-4 w-px bg-[var(--zorg-border-subtle)] shrink-0" />}

        <div className="flex items-center gap-2 min-w-0">
          {Icon && <Icon className="w-4 h-4 text-cyan-500 dark:text-cyan-400 shrink-0" />}
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-bold text-[var(--zorg-text-primary)] truncate max-w-[160px] sm:max-w-xs md:max-w-none whitespace-nowrap">
              {title}
            </span>
            {subtitle && (
              <>
                <span className="hidden sm:inline text-[var(--zorg-text-muted)] text-xs">·</span>
                <span className="hidden sm:inline text-[11px] font-mono text-[var(--zorg-text-muted)] whitespace-nowrap">
                  {subtitle}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Center: Unified Segmented Tabs or Custom Slot */}
      {centerSlot ? (
        <div className="flex items-center shrink-0">{centerSlot}</div>
      ) : tabs && tabs.length > 0 && onSelectTab ? (
        <div className="flex items-center gap-1 min-w-0 max-w-3xl">
          {hasOverflow && (
            <button
              type="button"
              onClick={() => scrollTabs('left')}
              data-testid="lab-shell-scroll-left"
              aria-label="Scroll tabs left"
              className="h-7 w-6 rounded-md border border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          )}
          <div
            ref={tabsContainerRef}
            onScroll={checkOverflow}
            className="flex items-center gap-1 p-0.5 rounded-lg border border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-canvas)] overflow-x-auto no-scrollbar min-w-0"
          >
            {tabs.map((tab) => {
              const isActive = activeTabId === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={(e) => {
                    onSelectTab(tab.id);
                    if (typeof e.currentTarget.scrollIntoView === 'function') {
                      e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                    }
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-cyan-600 text-white shadow-xs'
                      : 'text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)] hover:bg-[var(--zorg-bg-elevated)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          {hasOverflow && (
            <button
              type="button"
              onClick={() => scrollTabs('right')}
              data-testid="lab-shell-scroll-right"
              aria-label="Scroll tabs right"
              className="h-7 w-6 rounded-md border border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ) : null}

      {/* Right / End: Utility Controls */}
      {rightSlot && <div className="flex items-center gap-1.5 shrink-0">{rightSlot}</div>}
    </div>
  );
};

