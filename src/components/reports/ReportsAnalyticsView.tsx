import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Circle,
  Download,
  Layers,
  Play,
  Printer,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import {
  CHALLENGE_TO_SIMULATION_MAP,
  MASTER_HARDENING_CHALLENGE_IDS,
  VALID_CHALLENGE_IDS,
  useSimulationStore,
} from '../../stores/simulationStore';
import { CURRICULUM_LESSONS, CURRICULUM_MILESTONES } from '../../data/curriculumData';
import { MACRO_DOMAINS, WORLDS_REGISTRY } from '../../data/universeData';

function formatChallengeLabel(challengeId: string, isAr: boolean): string {
  const customLabels: Record<string, { ar: string; en: string }> = {
    'orientation-guided-challenge': {
      ar: 'مهمة التوجيه الأولية (فحص وتعديل الجدار الناري)',
      en: 'Orientation Guided Mission (Firewall Inspection)',
    },
    'cia-balance-challenge': {
      ar: 'تحدي موازنة ثالوث CIA وتقليل المخاطر',
      en: 'CIA Triad Balance & Risk Challenge',
    },
    'internals-memory-challenge': {
      ar: 'تحدي عزل الذاكرة واستدعاءات النظام',
      en: 'System Internals & Memory Challenge',
    },
    'subnet-routing-challenge': {
      ar: 'تحدي تقسيم الشبكات CIDR والتوجيه',
      en: 'Subnetting & Routing Challenge',
    },
    'firewall-rule-mastery': {
      ar: 'إتقان قواعد الجدار الناري ACL والمنطقة المحايدة DMZ',
      en: 'Firewall ACL & DMZ Mastery',
    },
    'crypto-avalanche-challenge': {
      ar: 'تحدي التجزئة والتأثير الجليدي للتشفير',
      en: 'Cryptography Avalanche Challenge',
    },
    'kerberos-ticket-challenge': {
      ar: 'تحدي تذاكر Kerberos و Active Directory',
      en: 'Kerberos Ticket & AD Challenge',
    },
    'linux-hardening': {
      ar: 'التحدي المتقدم: تحصين خادم لينكس',
      en: 'Master Hardening: Linux Server',
    },
    windows_hardening: {
      ar: 'التحدي المتقدم: تحصين خادم ويندوز',
      en: 'Master Hardening: Windows Server',
    },
    soc_master: {
      ar: 'التحدي المتقدم: الاستجابة في مركز العمليات SOC',
      en: 'Master Challenge: SOC Incident Defense',
    },
    appsec_master: {
      ar: 'التحدي المتقدم: أمن تطبيقات الويب',
      en: 'Master Challenge: Application Security',
    },
    nexora_master: {
      ar: 'التحدي الشامل: بنية شبكة Nexora',
      en: 'Master Challenge: Nexora Enterprise Network',
    },
    ad_nexora_migration_master: {
      ar: 'التحدي المتقدم: تأمين ترحيل Active Directory',
      en: 'Master Challenge: AD Security Migration',
    },
  };

  if (customLabels[challengeId]) {
    return isAr ? customLabels[challengeId].ar : customLabels[challengeId].en;
  }

  return challengeId
    .split(/[-_]/g)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export const ReportsAnalyticsView: React.FC = () => {
  const language = useSimulationStore((s) => s.language);
  const completedLessons = useSimulationStore((s) => s.completedLessons) || [];
  const lessonProgress = useSimulationStore((s) => s.lessonProgress) || {};
  const completedChallenges = useSimulationStore((s) => s.completedChallenges) || [];
  const activeLessonId = useSimulationStore((s) => s.activeLessonId);
  const setActiveLessonId = useSimulationStore((s) => s.setActiveLessonId);
  const setActiveSimulation = useSimulationStore((s) => s.setActiveSimulation);
  const exportProgressSnapshot = useSimulationStore((s) => s.exportProgressSnapshot);

  const [exportBanner, setExportBanner] = useState<string | null>(null);
  const isAr = language === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const analytics = useMemo(() => {
    const orderedLessonIds = CURRICULUM_MILESTONES.flatMap((m) => m.lessonIds);
    const allLessonIds = orderedLessonIds.length > 0 ? orderedLessonIds : Object.keys(CURRICULUM_LESSONS);
    const completedLessonSet = new Set(completedLessons);
    const completedChallengeSet = new Set(completedChallenges);

    const quizPassedCount = allLessonIds.filter((id) => lessonProgress[id]?.isQuizPassed === true).length;
    const taskPassedCount = allLessonIds.filter((id) => lessonProgress[id]?.isTaskPassed === true).length;

    const milestoneStats = CURRICULUM_MILESTONES.map((milestone) => {
      const doneLessons = milestone.lessonIds.filter((id) => completedLessonSet.has(id));
      const percent =
        milestone.lessonIds.length > 0
          ? Math.round((doneLessons.length / milestone.lessonIds.length) * 100)
          : 0;
      const isComplete =
        milestone.lessonIds.length > 0 && doneLessons.length === milestone.lessonIds.length;
      return {
        milestone,
        doneCount: doneLessons.length,
        totalCount: milestone.lessonIds.length,
        percent,
        isComplete,
      };
    });

    const completedMilestonesCount = milestoneStats.filter((item) => item.isComplete).length;
    const masterChallengesCompleted = Array.from(MASTER_HARDENING_CHALLENGE_IDS).filter((id) =>
      completedChallengeSet.has(id)
    ).length;

    const totalLessonsCount = allLessonIds.length;
    const overallPercent =
      totalLessonsCount > 0 ? Math.round((completedLessons.length / totalLessonsCount) * 100) : 0;

    const nextPendingLessonId =
      allLessonIds.find((id) => !completedLessonSet.has(id)) || activeLessonId || allLessonIds[0];

    const allChallengeList = Array.from(VALID_CHALLENGE_IDS);

    const domainCoverage = MACRO_DOMAINS.map((domain) => {
      const domainSims = new Set<string>();
      domain.worldIds.forEach((worldId) => {
        const world = WORLDS_REGISTRY[worldId];
        if (world?.simulationType) {
          domainSims.add(world.simulationType);
        }
      });

      const domainLessons = allLessonIds.filter((id) => {
        const lesson = CURRICULUM_LESSONS[id];
        if (!lesson) return false;
        return (lesson.worldId && domain.worldIds.includes(lesson.worldId)) || domainSims.has(lesson.simulationId);
      });
      const domainLessonsDone = domainLessons.filter((id) => completedLessonSet.has(id)).length;

      const domainChallenges = allChallengeList.filter((cId) => {
        const target = CHALLENGE_TO_SIMULATION_MAP[cId];
        if (!target) return false;
        const targets = Array.isArray(target) ? target : [target];
        return targets.some((sim) => domainSims.has(sim));
      });
      const domainChallengesDone = domainChallenges.filter((cId) => completedChallengeSet.has(cId)).length;

      return {
        domain,
        worldCount: domain.worldIds.length,
        lessonsDone: domainLessonsDone,
        lessonsTotal: domainLessons.length,
        challengesDone: domainChallengesDone,
        challengesTotal: domainChallenges.length,
      };
    });

    return {
      allLessonIds,
      completedLessonSet,
      completedChallengeSet,
      totalLessonsCount,
      quizPassedCount,
      taskPassedCount,
      milestoneStats,
      completedMilestonesCount,
      masterChallengesCompleted,
      totalChallengesCount: allChallengeList.length,
      overallPercent,
      nextPendingLessonId,
      allChallengeList,
      domainCoverage,
    };
  }, [activeLessonId, completedChallenges, completedLessons, lessonProgress]);

  const handleOpenLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    setActiveSimulation('lesson');
  };

  const handleOpenChallengeLab = (challengeId: string) => {
    const mapped = CHALLENGE_TO_SIMULATION_MAP[challengeId];
    const targetSim = Array.isArray(mapped) ? mapped[0] : mapped;
    if (targetSim) {
      setActiveSimulation(targetSim);
    }
  };

  const handleExport = () => {
    try {
      const json = exportProgressSnapshot();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `zorg-progress-report-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      setExportBanner(
        isAr
          ? 'تم تصدير سجل التقدم المحلي بنجاح بصيغة JSON.'
          : 'Local progress snapshot exported as JSON.'
      );
    } catch {
      setExportBanner(
        isAr
          ? 'تعذر إنشاء ملف التصدير في المتصفح الحالي.'
          : 'Could not generate JSON export in this browser context.'
      );
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <div
      data-testid="reports-analytics-view"
      className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 zorg-canvas text-[var(--zorg-text-primary)]"
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header & Action Bar */}
        <section className="rounded-2xl bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] p-6">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold text-cyan-600 dark:text-cyan-400">
                <BarChart3 className="w-4 h-4 shrink-0" />
                <span>
                  {isAr
                    ? 'الأكاديمية والمنهج · تقارير الإنجاز والتحليلات الفعلية · ZORG'
                    : 'Academy & Curriculum · Verified Progress Analytics · ZORG'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--zorg-text-primary)]">
                {isAr ? 'سجل التقدم وتقارير الجاهزية العملية' : 'Progress Analytics & Readiness Transcript'}
              </h1>
              <p className="text-sm text-[var(--zorg-text-secondary)] leading-relaxed">
                {isAr
                  ? 'قراءة حية ومباشرة لحالتك المحفوظة محلياً: الدروس المجتازة بالكامل (الاختبار + المهمة العملية)، التحديات المتحققة داخل المختبرات، وتغطية النطاقات المعرفية.'
                  : 'Real telemetry derived directly from your locally persisted progress: completed curriculum lessons, verified lab challenges, and domain coverage.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0 print:hidden">
              <button
                type="button"
                onClick={handleExport}
                data-testid="reports-export-btn"
                className="h-9 px-3.5 rounded-lg border border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] hover:border-cyan-500/40 text-xs font-semibold text-[var(--zorg-text-primary)] flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                <span>{isAr ? 'تصدير سجل JSON' : 'Export JSON'}</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                data-testid="reports-print-btn"
                className="h-9 px-3.5 rounded-lg border border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] hover:border-cyan-500/40 text-xs font-semibold text-[var(--zorg-text-primary)] flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5 text-[var(--zorg-text-muted)] shrink-0" />
                <span>{isAr ? 'طباعة السجل' : 'Print Transcript'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleOpenLesson(analytics.nextPendingLessonId)}
                data-testid="reports-continue-btn"
                className="h-9 px-4 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 shrink-0" />
                <span>{isAr ? 'متابعة الدرس التالي' : 'Continue Learning'}</span>
              </button>
            </div>
          </div>

          {exportBanner && (
            <div
              data-testid="reports-export-banner"
              role="status"
              className="mt-4 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs font-medium text-emerald-700 dark:text-emerald-300"
            >
              {exportBanner}
            </div>
          )}
        </section>

        {/* Summary KPI Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="zorg-card rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--zorg-text-muted)]">
              <span>{isAr ? 'نسبة إتمام المنهج' : 'Curriculum Completion'}</span>
              <BookOpen className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span
                data-testid="reports-overall-percent"
                className="text-3xl font-black font-mono tabular-nums text-[var(--zorg-text-primary)]"
              >
                {analytics.overallPercent}%
              </span>
              <span className="text-xs font-mono tabular-nums text-[var(--zorg-text-muted)]">
                {completedLessons.length}/{analytics.totalLessonsCount} {isAr ? 'درس' : 'lessons'}
              </span>
            </div>
            <div className="h-1.5 w-full bg-[var(--zorg-bg-elevated)] rounded-sm overflow-hidden border border-[var(--zorg-border-subtle)]">
              <div
                className="h-full bg-cyan-500 transition-all duration-300"
                style={{ width: `${analytics.overallPercent}%` }}
              />
            </div>
          </div>

          <div className="zorg-card rounded-xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--zorg-text-muted)]">
              <span>{isAr ? 'اجتياز الاختبارات والمهام' : 'Quizzes & Guided Tasks'}</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="text-2xl font-black font-mono tabular-nums text-[var(--zorg-text-primary)]">
              {analytics.quizPassedCount} / {analytics.totalLessonsCount}
            </div>
            <div className="text-xs text-[var(--zorg-text-secondary)] font-mono tabular-nums">
              {isAr
                ? `مهام عملية منجزة: ${analytics.taskPassedCount} من ${analytics.totalLessonsCount}`
                : `Tasks verified: ${analytics.taskPassedCount} of ${analytics.totalLessonsCount}`}
            </div>
          </div>

          <div className="zorg-card rounded-xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--zorg-text-muted)]">
              <span>{isAr ? 'التحديات المخبرية المتحققة' : 'Verified Lab Challenges'}</span>
              <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div
              data-testid="reports-verified-challenges"
              className="text-2xl font-black font-mono tabular-nums text-[var(--zorg-text-primary)]"
            >
              {completedChallenges.length} / {analytics.totalChallengesCount}
            </div>
            <div className="text-xs text-[var(--zorg-text-secondary)] font-mono tabular-nums">
              {isAr
                ? `تحديات رئيسية (Master): ${analytics.masterChallengesCompleted}/${MASTER_HARDENING_CHALLENGE_IDS.size}`
                : `Master hardening: ${analytics.masterChallengesCompleted}/${MASTER_HARDENING_CHALLENGE_IDS.size}`}
            </div>
          </div>

          <div className="zorg-card rounded-xl p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--zorg-text-muted)]">
              <span>{isAr ? 'المستويات المكتملة' : 'Completed Levels'}</span>
              <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="text-2xl font-black font-mono tabular-nums text-[var(--zorg-text-primary)]">
              {analytics.completedMilestonesCount} / {CURRICULUM_MILESTONES.length}
            </div>
            <div className="text-xs text-[var(--zorg-text-secondary)]">
              {analytics.completedMilestonesCount === CURRICULUM_MILESTONES.length && CURRICULUM_MILESTONES.length > 0
                ? isAr
                  ? 'جميع المستويات الـ ١١ مكتملة بالكامل'
                  : 'All 11 curriculum levels verified complete'
                : isAr
                ? 'اكتمال المستوى يتطلب إنهاء جميع دروسه'
                : 'A level completes once all its lessons pass'}
            </div>
          </div>
        </section>

        {/* Main 2-Column Body: Curriculum Breakdown & Verified Challenge Ledger */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Curriculum Milestones Breakdown (2 cols on xl) */}
          <section className="xl:col-span-2 zorg-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--zorg-border-subtle)] pb-3">
              <div>
                <h2 className="text-base font-bold text-[var(--zorg-text-primary)]">
                  {isAr ? 'تقدم مستويات المنهج (المستوى ٠ إلى ١٠)' : 'Curriculum Level Breakdown (Level 0–10)'}
                </h2>
                <p className="text-xs text-[var(--zorg-text-muted)] mt-0.5">
                  {isAr
                    ? 'انقر على أي درس للانتقال المباشر إليه أو مراجعته.'
                    : 'Select any lesson row to launch or review its guided lab and assessment.'}
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-[var(--zorg-text-muted)]">
                {analytics.completedMilestonesCount}/{CURRICULUM_MILESTONES.length}
              </span>
            </div>

            <div className="space-y-3">
              {analytics.milestoneStats.map(({ milestone, doneCount, totalCount, percent, isComplete }) => (
                <div
                  key={milestone.id}
                  className="rounded-xl bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] p-4 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {isComplete ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-[var(--zorg-text-muted)] shrink-0" />
                        )}
                        <h3 className="text-sm font-bold text-[var(--zorg-text-primary)] truncate">
                          {isAr ? milestone.titleAr : milestone.titleEn}
                        </h3>
                      </div>
                      {(milestone.iraqiSubjectNameAr || milestone.iraqiSubjectNameEn) && (
                        <p className="text-[11px] text-[var(--zorg-text-muted)] mt-0.5 ms-6 truncate">
                          {isAr ? milestone.iraqiSubjectNameAr : milestone.iraqiSubjectNameEn}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0 ms-6 sm:ms-0">
                      <span className="text-xs font-mono tabular-nums font-semibold text-[var(--zorg-text-secondary)]">
                        {doneCount}/{totalCount}
                      </span>
                      <span className="text-xs font-mono tabular-nums font-bold text-cyan-600 dark:text-cyan-400 w-10 text-end">
                        {percent}%
                      </span>
                    </div>
                  </div>

                  <div className="h-1 w-full bg-[var(--zorg-bg-canvas)] rounded-sm overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isComplete ? 'bg-emerald-500' : 'bg-cyan-500'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                    {milestone.lessonIds.map((lId) => {
                      const lesson = CURRICULUM_LESSONS[lId];
                      if (!lesson) return null;
                      const isDone = analytics.completedLessonSet.has(lId);
                      const prog = lessonProgress[lId];
                      const quizOk = prog?.isQuizPassed === true;
                      const taskOk = prog?.isTaskPassed === true;

                      return (
                        <button
                          type="button"
                          key={lId}
                          onClick={() => handleOpenLesson(lId)}
                          className="text-start p-2.5 rounded-lg bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] hover:border-cyan-500/40 transition-colors flex items-center justify-between gap-2 cursor-pointer group"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[var(--zorg-text-primary)] group-hover:text-cyan-600 dark:group-hover:text-cyan-300 truncate">
                              {isAr ? lesson.titleAr : lesson.titleEn}
                            </div>
                            <div className="text-[11px] font-mono text-[var(--zorg-text-muted)] mt-0.5 tabular-nums">
                              {isDone
                                ? isAr
                                  ? 'مكتمل (اختبار + مهمة)'
                                  : 'Verified Complete'
                                : isAr
                                ? `الاختبار: ${quizOk ? '✓' : '—'} · المهمة: ${taskOk ? '✓' : '—'}`
                                : `Quiz: ${quizOk ? '✓' : '—'} · Task: ${taskOk ? '✓' : '—'}`}
                            </div>
                          </div>
                          <ArrowIcon className="w-3.5 h-3.5 text-[var(--zorg-text-muted)] group-hover:text-cyan-500 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Right Column: Challenge Ledger + Domain Coverage */}
          <div className="space-y-6">
            {/* Verified Challenge Ledger */}
            <section className="zorg-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--zorg-border-subtle)] pb-3">
                <h2 className="text-base font-bold text-[var(--zorg-text-primary)]">
                  {isAr ? 'سجل التحديات المخبرية' : 'Lab Challenge Ledger'}
                </h2>
                <span className="text-xs font-mono tabular-nums text-[var(--zorg-text-muted)]">
                  {completedChallenges.length}/{analytics.totalChallengesCount}
                </span>
              </div>

              {completedChallenges.length === 0 ? (
                <div
                  data-testid="reports-empty-challenges"
                  className="p-4 rounded-xl bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] space-y-3 text-xs text-[var(--zorg-text-secondary)] leading-relaxed"
                >
                  <p>
                    {isAr
                      ? 'لم يتم إكمال أي تحدٍ مخبري متحقق بعد. افتح أي مختبر تفاعلي أو تحدٍ رئيسي وسيُوثّق هنا فور اجتياز الفحص الحي.'
                      : 'No verified lab challenges recorded yet. Complete a live simulation check in any laboratory to record verified mastery here.'}
                  </p>
                  <div className="flex flex-wrap gap-2 print:hidden">
                    <button
                      type="button"
                      onClick={() => setActiveSimulation('firewall')}
                      className="px-3 py-1.5 rounded-lg bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] hover:border-cyan-500/40 text-xs font-semibold text-cyan-600 dark:text-cyan-400 cursor-pointer"
                    >
                      {isAr ? 'مختبر جدار الحماية' : 'Open Firewall Lab'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSimulation('range')}
                      className="px-3 py-1.5 rounded-lg bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] hover:border-cyan-500/40 text-xs font-semibold text-cyan-600 dark:text-cyan-400 cursor-pointer"
                    >
                      {isAr ? 'الميدان السيبراني' : 'Open Cyber Range'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar pe-1">
                  {completedChallenges.map((cId) => (
                    <button
                      type="button"
                      key={cId}
                      onClick={() => handleOpenChallengeLab(cId)}
                      className="w-full text-start p-3 rounded-lg bg-emerald-500/8 border border-emerald-500/30 hover:border-emerald-500/50 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[var(--zorg-text-primary)] truncate">
                            {formatChallengeLabel(cId, isAr)}
                          </div>
                          <div className="text-[10px] font-mono text-[var(--zorg-text-muted)] truncate" dir="ltr">
                            {cId}
                          </div>
                        </div>
                      </div>
                      <ArrowIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    </button>
                  ))}
                </div>
              )}

              {/* Recommended Next Challenge */}
              {analytics.allChallengeList.some((cId) => !analytics.completedChallengeSet.has(cId)) && (
                <div className="pt-3 border-t border-[var(--zorg-border-subtle)] space-y-2 print:hidden">
                  <div className="text-xs font-semibold text-[var(--zorg-text-muted)]">
                    {isAr ? 'تحديات جاهزة للتدريب' : 'Next Available Labs'}
                  </div>
                  <div className="space-y-1.5">
                    {analytics.allChallengeList
                      .filter((cId) => !analytics.completedChallengeSet.has(cId))
                      .slice(0, 4)
                      .map((cId) => (
                        <button
                          type="button"
                          key={cId}
                          onClick={() => handleOpenChallengeLab(cId)}
                          className="w-full text-start px-3 py-2 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] hover:border-cyan-500/40 text-xs font-medium text-[var(--zorg-text-secondary)] hover:text-[var(--zorg-text-primary)] flex items-center justify-between gap-2 cursor-pointer transition-colors"
                        >
                          <span className="truncate">{formatChallengeLabel(cId, isAr)}</span>
                          <ArrowIcon className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </section>

            {/* Macro-Domain Coverage */}
            <section className="zorg-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--zorg-border-subtle)] pb-3">
                <h2 className="text-base font-bold text-[var(--zorg-text-primary)] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                  <span>{isAr ? 'تغطية النطاقات العشرة' : 'Macro-Domain Coverage'}</span>
                </h2>
                <span className="text-xs font-mono tabular-nums text-[var(--zorg-text-muted)]">
                  {MACRO_DOMAINS.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {analytics.domainCoverage.map(
                  ({ domain, worldCount, lessonsDone, lessonsTotal, challengesDone, challengesTotal }) => (
                    <div
                      key={domain.id}
                      className="p-3 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[var(--zorg-text-primary)] truncate">
                          {domain.id}. {isAr ? domain.nameAr : domain.nameEn}
                        </div>
                        <div className="text-[11px] font-mono text-[var(--zorg-text-muted)] tabular-nums mt-0.5">
                          {isAr ? `${worldCount} عوالم` : `${worldCount} worlds`}
                          {lessonsTotal > 0 &&
                            (isAr
                              ? ` · الدروس ${lessonsDone}/${lessonsTotal}`
                              : ` · Lessons ${lessonsDone}/${lessonsTotal}`)}
                          {challengesTotal > 0 &&
                            (isAr
                              ? ` · التحديات ${challengesDone}/${challengesTotal}`
                              : ` · Labs ${challengesDone}/${challengesTotal}`)}
                        </div>
                      </div>
                    </div>
                  )
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
