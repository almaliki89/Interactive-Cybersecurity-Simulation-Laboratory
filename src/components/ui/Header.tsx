import React, { useState, useEffect, useRef } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Compass,
  Layers3,
  Menu,
  Moon,
  Palette,
  Search,
  Sun,
  Workflow,
  HelpCircle,
  ListChecks,
  GraduationCap,
  X,
} from 'lucide-react';
import { useSimulationStore } from '../../stores/simulationStore';
import { simulationRegistry } from '../../simulations/registry';
import { GettingStartedGuide } from './GettingStartedGuide';
import { useLabCompanionStore } from '../../stores/labCompanionStore';
import { hasLabGuide } from '../../data/labGuides';
import { hasLabExam } from '../../data/examIndex';
import { useExamStore } from '../../stores/examStore';

const primaryNavigation = [
  { id: 'landing', ar: 'الرئيسية', en: 'Home', icon: Compass },
  { id: 'lesson', ar: 'ابدأ هنا (المبتدئون)', en: 'Start Here', icon: BookOpen },
  { id: 'explorer', ar: 'المختبرات', en: 'Laboratories', icon: Layers3 },
  { id: 'range', ar: 'الميدان', en: 'Cyber Range', icon: Activity },
  { id: 'paths', ar: 'المسارات', en: 'Paths', icon: Workflow },
] as const;

const formatSimTime = (value: number) => {
  const total = Math.max(0, Math.floor(value || 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (part: number) => String(part).padStart(2, '0');
  return hours > 0 ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
};

export interface HeaderProps {
  onToggleMobileSidebar?: () => void;
}

const ZorgMark: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 2.2 20.2 7v10L12 21.8 3.8 17V7z" stroke="currentColor" strokeWidth="1.3" opacity="0.5" />
    <path
      d="M8.4 8.6h7.2l-7.2 6.8h7.2"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Header: React.FC<HeaderProps> = ({ onToggleMobileSidebar }) => {
  const language = useSimulationStore((state) => state.language);
  const setLanguage = useSimulationStore((state) => state.setLanguage);
  const theme = useSimulationStore((state) => state.theme);
  const setTheme = useSimulationStore((state) => state.setTheme);
  const activeSimulationId = useSimulationStore((state) => state.activeSimulationId);
  const setActiveSimulation = useSimulationStore((state) => state.setActiveSimulation);
  const setIsSearchOpen = useSimulationStore((state) => state.setIsSearchOpen);
  const clockStatus = useSimulationStore((state) => state.clockStatus);
  const virtualTime = useSimulationStore((state) => state.virtualTime);
  const clockSpeed = useSimulationStore((state) => state.clockSpeed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const isAr = language === 'ar';

  const registration = simulationRegistry[activeSimulationId];
  const legacyLabLabels: Record<string, { ar: string; en: string }> = {
    soc: { ar: 'مركز العمليات SOC وهندسة الكشف', en: 'SOC Operations & Detection Engineering' },
    forensics: { ar: 'التحقيق الجنائي الرقمي', en: 'Digital Forensics World' },
    devsecops: { ar: 'أمن سلاسل التوريد والـ DevSecOps', en: 'Software Supply Chain & DevSecOps' },
    cloud: { ar: 'أمن الحوسبة السحابية', en: 'Cloud Security World' },
    containers: { ar: 'أمن الحاويات وكوبرنيتيس', en: 'Container & K8s Security' },
  };
  const currentLabName = legacyLabLabels[activeSimulationId]
    ? (isAr ? legacyLabLabels[activeSimulationId].ar : legacyLabLabels[activeSimulationId].en)
    : (isAr ? registration.nameAr : registration.nameEn);
  const isLabActive = registration?.category === 'lab' ||
    ['devsecops', 'forensics', 'soc', 'cloud', 'containers'].includes(activeSimulationId);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setMobileOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const changeTheme = () => {
    const nextTheme = theme === 'modern' ? 'light' : theme === 'light' ? 'dark' : 'modern';
    setTheme(nextTheme);
  };

  const goTo = (id: typeof primaryNavigation[number]['id']) => {
    setActiveSimulation(id);
    setMobileOpen(false);
  };

  return (
    <header className="atlas-header">
      <div className="atlas-header-inner">
        {isLabActive && (
          <button
            type="button"
            className="atlas-icon-btn"
            onClick={() => setActiveSimulation('explorer')}
            aria-label={isAr ? 'العودة إلى المختبرات' : 'Back to laboratories'}
            title={isAr ? 'العودة للكون' : 'Back to the universe'}
          >
            <ArrowLeft size={16} className={isAr ? 'rotate-180' : ''} />
          </button>
        )}

        <button type="button" className="atlas-brand" onClick={() => setActiveSimulation('landing')}>
          <span className="atlas-brand-mark"><ZorgMark size={20} /></span>
          <span className="atlas-brand-copy">
            <strong>ZORG</strong>
            <small>{isAr ? 'الميدان السيبراني' : 'CYBER RANGE'}</small>
          </span>
        </button>

        {isLabActive && (
          <>
            <span className="atlas-header-divider" />
            <div className="atlas-header-context">
              <span>{isAr ? 'المختبر الحالي' : 'CURRENT LAB'}</span>
              <strong>{currentLabName}</strong>
            </div>
          </>
        )}

        <nav className="atlas-nav" aria-label={isAr ? 'التنقل الرئيسي' : 'Primary navigation'}>
          {primaryNavigation.map((item) => {
            const Icon = item.icon;
            const active = activeSimulationId === item.id ||
              (item.id === 'explorer' && isLabActive);
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => goTo(item.id)}
                className={'atlas-nav-link' + (active ? ' is-active' : '')}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={14} />
                <span>{isAr ? item.ar : item.en}</span>
              </button>
            );
          })}
        </nav>

        <div className="atlas-actions">
          {hasLabGuide(activeSimulationId) && (
            <button
              type="button"
              className="atlas-guide-btn atlas-labguide-btn"
              onClick={() => useLabCompanionStore.getState().open()}
              aria-label={isAr ? 'دليل هذا المختبر' : 'Guide for this lab'}
              title={isAr ? 'افتح دليل المختبر خطوة بخطوة' : 'Open the step-by-step lab guide'}
              data-testid="lab-guide-btn"
            >
              <ListChecks size={16} />
              <span>{isAr ? 'دليل المختبر' : 'Lab guide'}</span>
            </button>
          )}
          {hasLabExam(activeSimulationId) && (
            <button
              type="button"
              className="atlas-guide-btn atlas-exam-btn"
              onClick={() => useExamStore.getState().open(activeSimulationId)}
              aria-label={isAr ? 'اختبر نفسك في هذا المختبر' : 'Exam on this lab'}
              title={isAr ? 'اختبار موقوت على هذا المختبر' : 'Timed exam on this lab'}
              data-testid="lab-exam-btn"
            >
              <GraduationCap size={16} />
              <span>{isAr ? 'اختبرني' : 'Exam'}</span>
            </button>
          )}
          <button
            type="button"
            className="atlas-guide-btn"
            onClick={() => setGuideOpen(true)}
            aria-label={isAr ? 'دليل الاستخدام' : 'User guide'}
            title={isAr ? 'كيف أستخدم ZORG؟' : 'How to use ZORG'}
            data-testid="zorg-user-guide-btn"
          >
            <HelpCircle size={16} />
            <span>{isAr ? 'الدليل' : 'Guide'}</span>
          </button>

          {isLabActive && (
            <span className="atlas-session">
              <i className={clockStatus === 'running' ? 'is-running' : ''} />
              <span>{isAr ? 'محاكاة' : 'SIM'}</span>
              <span dir="ltr">T+{formatSimTime(virtualTime)} · {clockSpeed}x</span>
            </span>
          )}

          <button
            type="button"
            className="atlas-search-btn"
            onClick={() => setIsSearchOpen(true)}
            aria-label={isAr ? 'بحث' : 'Search'}
            title={isAr ? 'بحث ( / )' : 'Search ( / )'}
          >
            <Search size={16} />
            <span>{isAr ? 'بحث' : 'Search'}</span>
            <kbd>⌘K</kbd>
          </button>

          <button
            type="button"
            className="atlas-icon-btn"
            onClick={() => setLanguage(isAr ? 'en' : 'ar')}
            data-testid="lang-toggle-btn"
            aria-label={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
            title={isAr ? 'English' : 'العربية'}
          >
            {isAr ? 'EN' : 'ع'}
          </button>

          <button
            type="button"
            className="atlas-icon-btn"
            onClick={changeTheme}
            data-testid="theme-toggle-btn"
            aria-label={isAr ? 'تغيير المظهر' : 'Change appearance'}
            title={isAr ? 'تغيير المظهر' : 'Change theme'}
          >
            {theme === 'light' ? <Sun size={16} /> : theme === 'dark' ? <Moon size={16} /> : <Palette size={16} />}
          </button>

          {isLabActive && (
            <button
              type="button"
              className="atlas-return-btn"
              aria-label={isAr ? 'العودة إلى الدرس' : 'Back to lesson'}
              title={isAr ? 'العودة إلى الدرس' : 'Back to lesson'}
              data-testid="return-to-lesson-btn"
              onClick={() => setActiveSimulation('lesson')}
            >
              <BookOpen size={15} />
              <span>{isAr ? 'الدرس' : 'Lesson'}</span>
            </button>
          )}

          <div className="atlas-mobile-menu-wrap" ref={mobileMenuRef}>
            <button
              type="button"
              className="atlas-icon-btn"
              onClick={() => setMobileOpen((open) => !open)}
              aria-label={mobileOpen ? (isAr ? 'إغلاق القائمة' : 'Close menu') : (isAr ? 'فتح القائمة' : 'Open menu')}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            {mobileOpen && (
              <div className="atlas-mobile-menu">
                <span className="atlas-mobile-menu-heading">{isAr ? 'التنقل' : 'NAVIGATION'}</span>
                {primaryNavigation.map((item) => {
                  const Icon = item.icon;
                  const active = activeSimulationId === item.id ||
                    (item.id === 'explorer' && isLabActive);
                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => goTo(item.id)}
                      className={'atlas-mobile-link' + (active ? ' is-active' : '')}
                    >
                      <Icon size={17} />
                      <span>{isAr ? item.ar : item.en}</span>
                    </button>
                  );
                })}
                <div className="atlas-mobile-menu-footer">
                  <span><i className={clockStatus === 'running' ? 'is-running' : ''} /> {isAr ? 'بيئة المحاكاة' : 'Simulation workspace'}</span>
                  <div>
                    {onToggleMobileSidebar && (
                      <button
                        type="button"
                        onClick={() => {
                          setMobileOpen(false);
                          onToggleMobileSidebar();
                        }}
                        aria-label={isAr ? 'القائمة المتقدمة والتقدم' : 'Sidebar & Progress'}
                      >
                        <Layers3 size={15} /> {isAr ? 'المختبرات والتقدم' : 'Labs & Progress'}
                      </button>
                    )}
                    <button type="button" onClick={() => { setIsSearchOpen(true); setMobileOpen(false); }}>
                      <Search size={15} /> {isAr ? 'بحث' : 'Search'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {guideOpen && <GettingStartedGuide onClose={() => setGuideOpen(false)} />}
      {isLabActive && (
        <div className="atlas-mobile-context">
          <span>{currentLabName}</span>
          <button type="button" onClick={() => setActiveSimulation('explorer')}>
            {isAr ? 'كل المختبرات' : 'All labs'} <ArrowUpRight size={13} />
          </button>
        </div>
      )}
    </header>
  );
};
