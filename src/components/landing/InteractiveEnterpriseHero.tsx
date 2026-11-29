import React, { useState, useEffect, useRef } from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import { MACRO_DOMAINS } from '../../data/universeData';
import {
  Shield,
  Server,
  Globe,
  ArrowRight,
  Play,
  Pause,
  Sparkles,
  Activity,
  Layers,
  Compass,
  Database,
  Search,
  Workflow,
  Target,
  Flag,
  Award,
} from 'lucide-react';
import { CURRICULUM_LESSONS, CURRICULUM_MILESTONES } from '../../data/curriculumData';

interface EnterprisePacket {
  id: string;
  source: string;
  destination: string;
  port: number;
  protocol: string;
  progress: number;
  state: 'moving' | 'blocked' | 'delivered';
  isMalicious: boolean;
  whyReason?: string;
}

export const InteractiveEnterpriseHero: React.FC = () => {
  const language = useSimulationStore((s) => s.language);
  const setActiveSimulation = useSimulationStore((s) => s.setActiveSimulation);
  const setSelectedMacroDomainId = useSimulationStore((s) => s.setSelectedMacroDomainId);
  const setIsSearchOpen = useSimulationStore((s) => s.setIsSearchOpen);
  const completedChallenges = useSimulationStore((s) => s.completedChallenges);
  const recordOnboardingAction = useSimulationStore((s) => s.recordOnboardingAction);
  const completeChallenge = useSimulationStore((s) => s.completeChallenge);
  const landingFirewallMode = useSimulationStore((s) => s.landingFirewallMode);
  const setLandingFirewallMode = useSimulationStore((s) => s.setLandingFirewallMode);
  const selectedEntity = useSimulationStore((s) => s.selectedEntity);
  const selectEntity = useSimulationStore((s) => s.selectEntity);
  const clearSelection = useSimulationStore((s) => s.clearSelection);
  const onboardingStep = useSimulationStore((s) => s.onboardingStep);
  const activeLessonId = useSimulationStore((s) => s.activeLessonId) || 'lesson-01-cia-triad';
  const completedLessons = useSimulationStore((s) => s.completedLessons) || [];
  const lessonProgress = useSimulationStore((s) => s.lessonProgress) || {};

  const isAr = language === 'ar';
  const activeLesson = CURRICULUM_LESSONS[activeLessonId] || CURRICULUM_LESSONS['lesson-01-cia-triad'];
  const activeMilestone =
    CURRICULUM_MILESTONES.find((m) => m.id === activeLesson?.milestoneId) || CURRICULUM_MILESTONES[0];
  const nextLessonId = activeLesson?.nextStep?.nextLessonId;
  const nextLesson = nextLessonId ? CURRICULUM_LESSONS[nextLessonId] : null;

  const totalLessonsCount = Object.keys(CURRICULUM_LESSONS).length;
  const progressPercent = Math.min(100, Math.round((completedLessons.length / (totalLessonsCount || 1)) * 100));

  const isCurrentLessonDone = completedLessons.includes(activeLessonId);
  const currentProg = lessonProgress[activeLessonId];
  const isCurrentLessonStarted =
    currentProg && (currentProg.currentStage > 0 || Object.keys(currentProg.checkedTaskSteps || {}).length > 0);

  const activeLessonStatus: 'not_started' | 'in_progress' | 'needs_review' | 'completed_verified' =
    isCurrentLessonDone
      ? 'completed_verified'
      : isCurrentLessonStarted
      ? currentProg?.isQuizPassed && !currentProg?.isTaskPassed
        ? 'needs_review'
        : 'in_progress'
      : 'not_started';

  const [isPaused, setIsPaused] = useState(false);
  const [packets, setPackets] = useState<EnterprisePacket[]>([]);
  const [followedPacketId, setFollowedPacketId] = useState<string | null>(null);
  const [whatChangedDiff, setWhatChangedDiff] = useState<{ before: string; after: string; reason: string } | null>(null);
  const [activityStream, setActivityStream] = useState<
    Array<{
      id: string;
      time: string;
      tag: string;
      messageAr: string;
      messageEn: string;
      level: 'info' | 'warn' | 'threat' | 'success';
    }>
  >([]);

  const nextPktId = useRef(1);

  // Activity Stream Generator
  useEffect(() => {
    const events = [
      {
        tag: 'DNS',
        messageAr: 'حل اسم النطاق api.internal.nexora عبر الخادم 10.0.0.53',
        messageEn: 'DNS recursive query resolved api.internal.nexora -> 10.0.0.53',
        level: 'info',
      },
      {
        tag: 'TLS 1.3',
        messageAr: 'تأسيس قناة مشفرة بمفتاح ECDHE وشهادة Root CA موثوقة',
        messageEn: 'TLS 1.3 channel established with ECDHE & trusted X.509 cert',
        level: 'success',
      },
      {
        tag: 'FIREWALL',
        messageAr: 'إسقاط حزمة واردة على المنفذ 445 (SMB) قادمة من WAN',
        messageEn: 'Firewall dropped ingress WAN probe targeting Port 445 SMB',
        level: 'warn',
      },
      {
        tag: 'KERBEROS',
        messageAr: 'إصدار تذكرة الخدمة TGS للمستخدم Sarah.Dev للوصول لخادم DB',
        messageEn: 'Kerberos TGS ticket granted for Sarah.Dev to DB service',
        level: 'info',
      },
      {
        tag: 'SIEM',
        messageAr: 'ربط 5 محاولات دخول فاشلة من IP 203.0.113.88 -> إنذار هجوم تخمين',
        messageEn: 'Correlated 5 failed logons from 203.0.113.88 -> Brute-Force Alert',
        level: 'threat',
      },
      {
        tag: 'APPSEC',
        messageAr: 'تنقية مدخلات SQL عبر استعلام معلمي (Prepared Statement)',
        messageEn: 'SQL query parameterized safely; zero injection risk',
        level: 'success',
      },
    ] as const;

    const interval = setInterval(() => {
      if (isPaused) return;
      const randomEvt = events[Math.floor(Math.random() * events.length)];
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0];

      setActivityStream((prev) => [{ id: `act-${Date.now()}`, time: timeStr, ...randomEvt }, ...prev.slice(0, 4)]);
    }, 2800);

    return () => clearInterval(interval);
  }, [isPaused]);

  // Spawning packets in the digital enterprise
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      const isMalicious = Math.random() < 0.45;
      const portChoices = isMalicious ? [23, 445, 80, 22] : [443, 53, 443, 88];
      const port = portChoices[Math.floor(Math.random() * portChoices.length)];

      const newPkt: EnterprisePacket = {
        id: `pkt-${nextPktId.current++}`,
        source: isMalicious ? '203.0.113.88' : '198.51.100.14',
        destination: '10.0.0.50',
        port,
        protocol:
          port === 53
            ? 'DNS'
            : port === 443
            ? 'HTTPS'
            : port === 88
            ? 'Kerberos'
            : port === 23
            ? 'TELNET'
            : port === 445
            ? 'SMB'
            : 'HTTP',
        progress: 0,
        state: 'moving',
        isMalicious,
        whyReason: isMalicious
          ? 'قادم من نطاق خارجي مجهول يستهدف منفذاً غير مشفر'
          : 'طلب شرعي مشفر عبر HTTPS/DNS',
      };

      setPackets((prev) => [...prev.slice(-9), newPkt]);
    }, 900);

    return () => clearInterval(interval);
  }, [isPaused]);

  // Packet animation loop
  const packetsRef = useRef<EnterprisePacket[]>([]);
  packetsRef.current = packets;

  useEffect(() => {
    let animId: number;
    const update = () => {
      if (isPaused) {
        animId = requestAnimationFrame(update);
        return;
      }

      const current = packetsRef.current;
      const next: EnterprisePacket[] = [];

      for (const p of current) {
        if (p.state === 'delivered' || p.state === 'blocked') {
          next.push({ ...p, progress: p.progress + 0.6 });
          continue;
        }

        const nextProg = p.progress + 1.1;

        // Firewall encounter at 48%
        if (nextProg >= 48 && p.progress < 48) {
          const shouldBlock =
            landingFirewallMode === 'block_all' ||
            (landingFirewallMode === 'strict' && p.port !== 443 && p.port !== 53) ||
            p.port === 23 ||
            p.port === 445;

          if (shouldBlock) {
            next.push({
              ...p,
              progress: 48,
              state: 'blocked',
              whyReason:
                landingFirewallMode === 'block_all'
                  ? 'سياسة الحظر الشامل الافتراضية مفعلة'
                  : `جدار الحماية أسقط المنفذ ${p.port} (${p.protocol}) لمنع التهديدات غير المشفرة`,
            });
            continue;
          }
        }

        if (nextProg >= 100) {
          next.push({ ...p, progress: 100, state: 'delivered' });
          continue;
        }

        next.push({ ...p, progress: nextProg });
      }

      setPackets(next.filter((p) => p.progress <= 112));
      animId = requestAnimationFrame(update);
    };

    animId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animId);
  }, [landingFirewallMode, isPaused]);

  const handleModeChange = (mode: 'strict' | 'permissive' | 'block_all') => {
    const beforeStr =
      landingFirewallMode === 'strict'
        ? 'صارم (HTTPS/DNS)'
        : landingFirewallMode === 'block_all'
        ? 'حظر شامل'
        : 'سماح واسع';
    const afterStr = mode === 'strict' ? 'صارم (HTTPS/DNS)' : mode === 'block_all' ? 'حظر شامل' : 'سماح واسع';

    setLandingFirewallMode(mode);

    setWhatChangedDiff({
      before: `الوضع السابق: ${beforeStr}`,
      after: `الوضع الجديد: ${afterStr}`,
      reason:
        mode === 'block_all'
          ? 'تم إيقاف كافة المنافذ لمنع أي اتصال طارئ'
          : mode === 'strict'
          ? 'تم حصر المرور على المنافذ المشفرة فقط 443 و 53'
          : 'تم فتح المنافذ للاختبار غير المقيد',
    });

    if (onboardingStep === 2 && mode !== 'strict') {
      recordOnboardingAction('alter_policy');
      completeChallenge('orientation-guided-challenge', { success: true });
    }
  };

  return (
    <div className="flex-1 overflow-y-auto zorg-canvas px-4 py-6 sm:px-8 sm:py-10 flex flex-col items-center select-none transition-colors duration-200">
      <div className="max-w-6xl w-full space-y-8">
        {/* 1. Calm Command Header: Clear Hierarchy & Single Primary Focal CTA */}
        <section className="max-w-3xl mx-auto text-center space-y-4">
          <div className="flex items-center justify-center gap-2 text-xs font-medium text-[var(--zorg-text-muted)]">
            <span className="font-semibold text-cyan-500 dark:text-cyan-400">
              {isAr ? 'منصة ZORG السيبرانية' : 'ZORG Cyber Simulation Lab'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {isAr ? '60 عالماً تفاعلياً وميدان عمليات حي' : '60 Interactive Worlds & Live Cyber Range'}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-[var(--zorg-text-primary)] tracking-tight leading-[1.18] text-balance">
            {isAr
              ? 'احترف الأمن السيبراني عبر الممارسة الحية ومحاكاة المعارك الواقعية.'
              : 'Master Cybersecurity Through Live Real-World Simulation.'}
          </h1>

          <p className="text-sm sm:text-base text-[var(--zorg-text-muted)] max-w-2xl mx-auto leading-relaxed text-balance">
            {isAr
              ? 'تتبع تدفق الحزم في الزمن الحقيقي، تصدَّ للهجمات، وتحكم بجدران الحماية ومصادقة Kerberos في بيئة عملياتية تتفاعل لحظياً مع كل قرار تتخذه.'
              : 'Inspect live network packet streams, neutralize attacks, and command next-gen firewalls in an interactive digital twin.'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => setActiveSimulation('lesson')}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'ابدأ التعلّم من الصفر (المسار العملي)' : 'Start Hands-On Learning Track'}</span>
            </button>

            <button
              onClick={() => setActiveSimulation('range')}
              className="px-5 py-2.5 rounded-xl bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-strong)] hover:border-cyan-500/50 text-[var(--zorg-text-primary)] font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4 text-cyan-500 dark:text-cyan-400 shrink-0" />
              <span>{isAr ? 'دخول الميدان السيبراني الشامل' : 'Enter Cyber Range'}</span>
            </button>

            <button
              onClick={() => setActiveSimulation('explorer')}
              className="px-4 py-2.5 rounded-xl text-[var(--zorg-text-secondary)] hover:text-cyan-500 dark:hover:text-cyan-400 font-semibold text-sm flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'استكشاف العوالم الـ 60' : 'Explore 60 Worlds'}</span>
            </button>
          </div>
        </section>

        {/* 2. Unified Student Mission Hub (Single-Elevation, Hairline-Divided 4-Question Strip) */}
        <section className="zorg-card rounded-2xl overflow-hidden text-start">
          <div className="px-5 py-4 border-b border-[var(--zorg-border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-500 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-sm font-bold text-[var(--zorg-text-primary)]">
                    {isAr ? 'مركز رحلة الطالب وتوجيه المبتدئ' : 'Student Mission & Beginner Journey Hub'}
                  </h2>
                  <span className="text-[var(--zorg-text-muted)] text-xs" aria-hidden="true">·</span>
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    {isAr ? 'رحلة خطوة بخطوة' : 'Step-by-Step Flow'}
                  </span>
                </div>
                <p className="text-xs text-[var(--zorg-text-muted)] mt-0.5">
                  {isAr
                    ? 'إجابات مباشرة توجه خطواتك التعليمية من الصفر إلى إثبات الاحتراف العملي'
                    : 'Clear answers to the 4 foundational questions guiding your progression'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setActiveSimulation('paths')}
                data-testid="hero-career-tracks-btn"
                className="px-3.5 py-2 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] hover:border-cyan-500/40 text-[var(--zorg-text-primary)] text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Workflow className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400 shrink-0" />
                <span>{isAr ? 'المسارات التخصصية' : 'Career Tracks'}</span>
              </button>
              <button
                onClick={() => setActiveSimulation('lesson')}
                data-testid="hero-resume-learning-btn"
                className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>
                  {isCurrentLessonDone
                    ? isAr
                      ? 'استئناف المنهج'
                      : 'Resume Curriculum'
                    : isCurrentLessonStarted
                    ? isAr
                      ? 'متابعة الدرس قيد الدراسة'
                      : 'Continue Current Lesson'
                    : isAr
                    ? 'بدء أول درس عملي'
                    : 'Start First Practical Lesson'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 shrink-0" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x rtl:divide-x-reverse divide-[var(--zorg-border-subtle)]">
            {/* Q1 */}
            <div className="p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-cyan-600 dark:text-cyan-400 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 shrink-0" />
                    <span>{isAr ? '1. أين أنا في المنهج؟' : '1. Where am I?'}</span>
                  </span>
                  <span className="font-mono text-[var(--zorg-text-muted)] tabular-nums">{progressPercent}%</span>
                </div>
                <div className="text-xs font-bold text-[var(--zorg-text-primary)] line-clamp-1">
                  {isAr ? activeMilestone.titleAr : activeMilestone.titleEn}
                </div>
                <div className="text-xs text-[var(--zorg-text-muted)] line-clamp-2 mt-0.5">
                  {isAr ? activeLesson.titleAr : activeLesson.titleEn}
                </div>
              </div>
              <div className="h-1.5 w-full bg-[var(--zorg-bg-canvas)] rounded-full overflow-hidden border border-[var(--zorg-border-subtle)]">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500 transition-all duration-500 rounded-full"
                  style={{ width: `${Math.max(4, progressPercent)}%` }}
                />
              </div>
            </div>

            {/* Q2 */}
            <div className="p-4 flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1.5">
                  <Award className="w-3.5 h-3.5 shrink-0" />
                  <span>{isAr ? '2. ماذا تعلمت حتى الآن؟' : '2. What have I learned?'}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-mono font-bold text-[var(--zorg-text-primary)] tabular-nums">
                    {completedLessons.length}
                  </span>
                  <span className="text-xs text-[var(--zorg-text-muted)]">
                    {isAr ? `من أصل ${totalLessonsCount} درساً` : `of ${totalLessonsCount} lessons`}
                  </span>
                </div>
              </div>
              <div className="text-[11px] font-mono text-[var(--zorg-text-muted)] flex items-center gap-2 pt-2 border-t border-[var(--zorg-border-subtle)]">
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums">
                  {completedChallenges.length} {isAr ? 'تحديات مثبتة' : 'Verified Labs'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{isAr ? 'تحقق عملي' : 'Engine Verified'}</span>
              </div>
            </div>

            {/* Q3 */}
            <div className="p-4 flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-amber-600 dark:text-amber-400 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 shrink-0" />
                    <span>{isAr ? '3. المهمة العملية المطلوبة' : '3. Practical Task'}</span>
                  </span>
                  <span
                    className={`text-[11px] font-mono font-semibold ${
                      activeLessonStatus === 'completed_verified'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : activeLessonStatus === 'in_progress'
                        ? 'text-amber-600 dark:text-amber-400'
                        : activeLessonStatus === 'needs_review'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-[var(--zorg-text-muted)]'
                    }`}
                  >
                    {activeLessonStatus === 'completed_verified' && (isAr ? 'مكتمل' : 'Verified')}
                    {activeLessonStatus === 'in_progress' && (isAr ? 'قيد التطبيق' : 'In Progress')}
                    {activeLessonStatus === 'needs_review' && (isAr ? 'للمراجعة' : 'Review')}
                    {activeLessonStatus === 'not_started' && (isAr ? 'جاهز للبدء' : 'Ready')}
                  </span>
                </div>
                <div className="text-xs font-semibold text-[var(--zorg-text-primary)] line-clamp-2">
                  {isAr ? activeLesson.guidedTask.taskTitleAr : activeLesson.guidedTask.taskTitleEn}
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[var(--zorg-border-subtle)] text-[11px] font-mono text-[var(--zorg-text-muted)]">
                <span className="text-cyan-600 dark:text-cyan-400 truncate">{activeLesson.simulationId}</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  {isAr ? 'المتطلبات مستوفاة' : 'Ready'}
                </span>
              </div>
            </div>

            {/* Q4 */}
            <div className="p-4 flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1.5">
                  <Flag className="w-3.5 h-3.5 shrink-0" />
                  <span>{isAr ? '4. ماذا أدرس بعد إكمالها؟' : '4. What to study next?'}</span>
                </div>
                {nextLesson ? (
                  <>
                    <div className="text-xs font-bold text-[var(--zorg-text-primary)] line-clamp-1">
                      {isAr ? nextLesson.titleAr : nextLesson.titleEn}
                    </div>
                    <div className="text-xs text-[var(--zorg-text-muted)] line-clamp-1 mt-0.5">
                      {isAr ? nextLesson.whyItMattersAr : nextLesson.whyItMattersEn}
                    </div>
                  </>
                ) : (
                  <div className="text-xs font-bold text-emerald-500">
                    {isAr ? 'تهانينا! أكملت المنهج بالكامل.' : 'Congratulations! All milestones completed.'}
                  </div>
                )}
              </div>
              <div className="pt-2 border-t border-[var(--zorg-border-subtle)] flex items-center justify-between text-[11px] font-mono text-[var(--zorg-text-muted)]">
                <span>{isAr ? 'المحطة القادمة' : 'Next Tier'}</span>
                <span className="text-indigo-500 dark:text-indigo-300 font-semibold tabular-nums">
                  {nextLesson ? `Milestone #${nextLesson.milestoneId}` : 'Cyber Range Master'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Interactive Live Digital Mesh Stage */}
        <section className="zorg-card rounded-2xl overflow-hidden">
          {/* Integrated Onboarding Guidance & Stage Controls */}
          <div className="px-4 sm:px-5 py-3 border-b border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-6 h-6 rounded-md bg-cyan-600 text-white font-mono font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                {onboardingStep}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--zorg-text-primary)] truncate">
                  {onboardingStep === 1 &&
                    (isAr
                      ? 'خطوة 1: انقر على جدار الحماية (Edge Firewall) أدناه لمعاينته'
                      : 'Step 1: Click the Edge Firewall node below to inspect it')}
                  {onboardingStep === 2 &&
                    (isAr
                      ? 'خطوة 2: غير سياسة الجدار المحيطي إلى "حظر شامل" أو "صارم"'
                      : 'Step 2: Change Perimeter ACL to "Block All" or "Strict"')}
                  {onboardingStep === 3 &&
                    (isAr
                      ? 'رائع! لقد غيرت سلوك الدفاع المحيطي وشاهدت أثره على تدفق الحزم فوراً'
                      : 'Verified: You changed perimeter defense behavior and witnessed live enforcement')}
                </div>
              </div>
              {onboardingStep === 3 && (
                <button
                  onClick={() => setActiveSimulation('explorer')}
                  className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{isAr ? 'ابدأ رحلة التعلم في العوالم' : 'Enter Universe'}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setIsPaused((prev) => !prev)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors cursor-pointer ${
                  isPaused
                    ? 'bg-amber-600 text-white border-amber-500'
                    : 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-text-secondary)] border-[var(--zorg-border-subtle)] hover:text-[var(--zorg-text-primary)]'
                }`}
                title="Pause/Play Simulation"
              >
                {isPaused ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3 fill-current" />}
                <span>{isPaused ? (isAr ? 'استئناف' : 'Resume') : (isAr ? 'إيقاف مؤقت' : 'Freeze')}</span>
              </button>

              <div className="flex items-center bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] rounded-lg p-0.5">
                <button
                  onClick={() => handleModeChange('strict')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    landingFirewallMode === 'strict'
                      ? 'bg-emerald-600 text-white'
                      : 'text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)]'
                  }`}
                >
                  {isAr ? 'صارم (443/53)' : 'Strict'}
                </button>
                <button
                  onClick={() => handleModeChange('block_all')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    landingFirewallMode === 'block_all'
                      ? 'bg-rose-600 text-white'
                      : 'text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)]'
                  }`}
                >
                  {isAr ? 'حظر شامل' : 'Block All'}
                </button>
                <button
                  onClick={() => handleModeChange('permissive')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    landingFirewallMode === 'permissive'
                      ? 'bg-amber-600 text-white'
                      : 'text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)]'
                  }`}
                >
                  {isAr ? 'سماح واسع' : 'Permissive'}
                </button>
              </div>
            </div>
          </div>

          {/* Hairline-Divided Telemetry Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-surface)] divide-x divide-[var(--zorg-border-subtle)] rtl:divide-x-reverse text-center text-xs">
            <div className="py-2.5 px-3">
              <div className="text-[11px] text-[var(--zorg-text-muted)]">
                {isAr ? 'سياسة الجدار' : 'Firewall Policy'}
              </div>
              <div className="font-mono font-bold text-[var(--zorg-text-primary)] text-xs mt-0.5 tabular-nums">
                {landingFirewallMode === 'strict'
                  ? 'STRICT (443/53)'
                  : landingFirewallMode === 'block_all'
                  ? 'BLOCK ALL'
                  : 'PERMISSIVE'}
              </div>
            </div>
            <div className="py-2.5 px-3">
              <div className="text-[11px] text-[var(--zorg-text-muted)]">
                {isAr ? 'العقد النشطة' : 'Active Segments'}
              </div>
              <div className="font-mono font-bold text-cyan-500 dark:text-cyan-400 text-xs mt-0.5 tabular-nums">
                5 {isAr ? 'عقد أمنية' : 'Nodes'}
              </div>
            </div>
            <div className="py-2.5 px-3">
              <div className="text-[11px] text-[var(--zorg-text-muted)]">
                {isAr ? 'منافذ محجوبة' : 'Blocked Probes'}
              </div>
              <div className="font-mono font-bold text-rose-500 dark:text-rose-400 text-xs mt-0.5 tabular-nums" dir="ltr">
                Port 23 / 445
              </div>
            </div>
            <div className="py-2.5 px-3">
              <div className="text-[11px] text-[var(--zorg-text-muted)]">
                {isAr ? 'التدفق الموثوق' : 'Trusted Ingress'}
              </div>
              <div className="font-mono font-bold text-emerald-500 dark:text-emerald-400 text-xs mt-0.5 tabular-nums" dir="ltr">
                TLS 1.3 · 443
              </div>
            </div>
          </div>

          {/* Policy Change Diff Notice */}
          {whatChangedDiff && (
            <div className="px-5 py-2 bg-[var(--zorg-bg-elevated)] border-b border-[var(--zorg-border-subtle)] flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono font-bold text-cyan-500 dark:text-cyan-400 shrink-0">
                  {isAr ? 'ماذا تغير؟' : 'Policy Diff:'}
                </span>
                <span className="text-[var(--zorg-text-primary)] font-medium truncate">{whatChangedDiff.after}</span>
                <span className="text-[var(--zorg-text-muted)] hidden sm:inline">— {whatChangedDiff.reason}</span>
              </div>
              <button
                onClick={() => setWhatChangedDiff(null)}
                className="text-xs text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)] font-mono cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {/* Topology Canvas */}
          <div className="relative h-72 sm:h-80 w-full bg-slate-950 overflow-hidden flex items-center justify-between px-4 sm:px-12">
            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
              <defs>
                <pattern id="enterprise-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(148, 163, 184, 0.3)" strokeWidth="0.6" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#enterprise-grid)" />
            </svg>

            <div className="absolute left-12 right-12 top-1/2 -translate-y-1/2 h-0.5 bg-slate-800 z-0">
              <div className="absolute inset-0 border-t border-dashed border-slate-700" />
            </div>

            {/* Node 1: WAN */}
            <div
              tabIndex={0}
              role="button"
              aria-label={isAr ? 'الإنترنت العام (WAN Gateway) - World 03' : 'Public Internet (WAN) - World 03'}
              onClick={() =>
                selectEntity('node', 'wan', {
                  name: isAr ? 'الإنترنت العام (WAN Gateway)' : 'Public Internet (WAN)',
                  details: isAr
                    ? 'مصدر تدفق الحزم الواردة والطلبات الشرعية ومحاولات الاستطلاع الخبيثة.'
                    : 'Source of ingress traffic, legitimate user requests, and port scans.',
                })
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectEntity('node', 'wan', {
                    name: isAr ? 'الإنترنت العام (WAN Gateway)' : 'Public Internet (WAN)',
                    details: isAr
                      ? 'مصدر تدفق الحزم الواردة والطلبات الشرعية ومحاولات الاستطلاع الخبيثة.'
                      : 'Source of ingress traffic, legitimate user requests, and port scans.',
                  });
                }
              }}
              className="relative z-10 flex flex-col items-center cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xl p-1"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-cyan-950/90 border border-cyan-500/70 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Globe className="w-6 h-6 text-cyan-400" />
              </div>
              <span className="text-xs font-bold text-slate-100 mt-2">{isAr ? 'الإنترنت WAN' : 'Internet WAN'}</span>
              <span className="text-[10px] font-mono text-slate-400">World #03</span>
            </div>

            {/* Node 2: Perimeter Firewall */}
            <div
              data-testid="hero-node-firewall"
              tabIndex={0}
              role="button"
              aria-label={isAr ? 'جدار الحماية المحيطي (Edge Firewall) - World 04' : 'Perimeter Firewall - World 04'}
              onClick={() => {
                selectEntity('node', 'fw-01', {
                  name: isAr ? 'جدار الحماية المحيطي (Edge Firewall)' : 'Perimeter Firewall',
                  details: isAr
                    ? 'يفحص الحزم تسلسلياً (First-Match) ويطبق قواعد ACL لعزل المنافذ غير المشفرة.'
                    : 'Inspects packets sequentially, enforcing strict stateful ACL policies.',
                });
                if (onboardingStep === 1) {
                  recordOnboardingAction('inspect_firewall');
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectEntity('node', 'fw-01', {
                    name: isAr ? 'جدار الحماية المحيطي (Edge Firewall)' : 'Perimeter Firewall',
                    details: isAr
                      ? 'يفحص الحزم تسلسلياً (First-Match) ويطبق قواعد ACL لعزل المنافذ غير المشفرة.'
                      : 'Inspects packets sequentially, enforcing strict stateful ACL policies.',
                  });
                  if (onboardingStep === 1) {
                    recordOnboardingAction('inspect_firewall');
                  }
                }
              }}
              className="relative z-10 flex flex-col items-center cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xl p-1"
            >
              <div
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl flex items-center justify-center border-2 group-hover:scale-105 transition-transform ${
                  landingFirewallMode === 'strict'
                    ? 'bg-emerald-950/90 border-emerald-500'
                    : landingFirewallMode === 'block_all'
                    ? 'bg-rose-950/90 border-rose-500 ring-4 ring-rose-500/20'
                    : 'bg-amber-950/90 border-amber-500'
                }`}
              >
                <Shield className="w-7 h-7 text-white" />
              </div>
              <span className="text-xs font-bold text-slate-100 mt-2">{isAr ? 'جدار الحماية' : 'Firewall'}</span>
              <span className="text-[10px] font-mono text-slate-400">World #04</span>
            </div>

            {/* Node 3: Web & App Server */}
            <div
              tabIndex={0}
              role="button"
              aria-label={isAr ? 'خادم التطبيقات والويب Nginx - World 08 / #09' : 'Web & App Server - World 08 / #09'}
              onClick={() =>
                selectEntity('node', 'web-01', {
                  name: isAr ? 'خادم التطبيقات والويب Nginx' : 'Web & App Server',
                  details: isAr
                    ? 'يستقبل طلبات HTTP/HTTPS ويتحقق من مدخلات المستخدمين لمنع ثغرات الحقن SQLi/XSS.'
                    : 'Handles HTTP lifecycles, terminates TLS, and enforces input sanitization.',
                })
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectEntity('node', 'web-01', {
                    name: isAr ? 'خادم التطبيقات والويب Nginx' : 'Web & App Server',
                    details: isAr
                      ? 'يستقبل طلبات HTTP/HTTPS ويتحقق من مدخلات المستخدمين لمنع ثغرات الحقن SQLi/XSS.'
                      : 'Handles HTTP lifecycles, terminates TLS, and enforces input sanitization.',
                  });
                }
              }}
              className="relative z-10 flex flex-col items-center cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xl p-1"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-indigo-950/90 border border-indigo-500/70 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Server className="w-6 h-6 text-indigo-400" />
              </div>
              <span className="text-xs font-bold text-slate-100 mt-2">{isAr ? 'خادم التطبيقات' : 'App Server'}</span>
              <span className="text-[10px] font-mono text-slate-400">World #08</span>
            </div>

            {/* Node 4: Database & IAM */}
            <div
              tabIndex={0}
              role="button"
              aria-label={isAr ? 'قاعدة البيانات وActive Directory - World 07 / #16' : 'Database & Directory - World 07 / #16'}
              onClick={() =>
                selectEntity('node', 'db-cluster', {
                  name: isAr ? 'قاعدة البيانات وActive Directory' : 'Database & Directory',
                  details: isAr
                    ? 'تخزين مشفر مع مصادقة Kerberos وصلاحيات وصول قائمة على الأدوار RBAC.'
                    : 'Encrypted PostgreSQL storage protected by Kerberos authentication & RBAC.',
                })
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectEntity('node', 'db-cluster', {
                    name: isAr ? 'قاعدة البيانات وActive Directory' : 'Database & Directory',
                    details: isAr
                      ? 'تخزين مشفر مع مصادقة Kerberos وصلاحيات وصول قائمة على الأدوار RBAC.'
                      : 'Encrypted PostgreSQL storage protected by Kerberos authentication & RBAC.',
                  });
                }
              }}
              className="relative z-10 flex flex-col items-center cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xl p-1"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-purple-950/90 border border-purple-500/70 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Database className="w-6 h-6 text-purple-400" />
              </div>
              <span className="text-xs font-bold text-slate-100 mt-2">{isAr ? 'قواعد البيانات' : 'Database'}</span>
              <span className="text-[10px] font-mono text-slate-400">World #07</span>
            </div>

            {/* Node 5: SOC & SIEM */}
            <div
              tabIndex={0}
              role="button"
              aria-label={isAr ? 'مركز العمليات SOC وربط SIEM - World 24' : 'SOC & SIEM Correlation - World 24'}
              onClick={() =>
                selectEntity('node', 'siem-engine', {
                  name: isAr ? 'مركز العمليات SOC وربط SIEM' : 'SOC & SIEM Correlation',
                  details: isAr
                    ? 'يحلل تدفق السجلات الحية ويكتشف الهجمات المعقدة عبر نوافذ الارتباط الزمني.'
                    : 'Ingests telemetry stream, evaluates correlation rules, and triggers containment.',
                })
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectEntity('node', 'siem-engine', {
                    name: isAr ? 'مركز العمليات SOC وربط SIEM' : 'SOC & SIEM Correlation',
                    details: isAr
                      ? 'يحلل تدفق السجلات الحية ويكتشف الهجمات المعقدة عبر نوافذ الارتباط الزمني.'
                      : 'Ingests telemetry stream, evaluates correlation rules, and triggers containment.',
                  });
                }
              }}
              className="relative z-10 flex flex-col items-center cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xl p-1"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-rose-950/90 border border-rose-500/70 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Activity className="w-6 h-6 text-rose-400" />
              </div>
              <span className="text-xs font-bold text-slate-100 mt-2">{isAr ? 'مركز SOC' : 'SOC Center'}</span>
              <span className="text-[10px] font-mono text-slate-400">World #24</span>
            </div>

            {/* Moving Packets */}
            {packets.map((pkt) => {
              const leftPct = 8 + (pkt.progress / 100) * 84;
              const isBlocked = pkt.state === 'blocked';
              const isFollowed = pkt.id === followedPacketId;

              return (
                <div
                  key={pkt.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFollowedPacketId(isFollowed ? null : pkt.id);
                    selectEntity('packet', pkt.id, {
                      name: `${pkt.protocol} Packet :${pkt.port}`,
                      details: `المصدر: ${pkt.source} ➔ الوجهة: ${pkt.destination} (${pkt.whyReason || 'حزمة بيانات'})`,
                    });
                  }}
                  style={{
                    left: `${leftPct}%`,
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`absolute z-20 cursor-pointer flex flex-col items-center ${
                    isFollowed ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-slate-950 rounded' : ''
                  }`}
                >
                  <div
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border shadow-sm flex items-center gap-1 transition-transform hover:scale-110 ${
                      isBlocked
                        ? 'bg-rose-600 border-rose-400 text-white'
                        : pkt.isMalicious
                        ? 'bg-amber-600 border-amber-300 text-white'
                        : 'bg-cyan-600 border-cyan-300 text-white'
                    }`}
                  >
                    <span>{pkt.protocol}</span>
                    <span className="text-[9px] opacity-85">:{pkt.port}</span>
                  </div>
                  {isBlocked && (
                    <span className="text-[8px] font-mono bg-rose-950 text-rose-300 px-1 rounded mt-0.5 border border-rose-800">
                      BLOCKED
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Selected Entity Inspector Strip */}
          {selectedEntity && (
            <div className="px-5 py-3 bg-[var(--zorg-bg-elevated)] border-t border-[var(--zorg-border-subtle)] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono font-bold text-cyan-500 dark:text-cyan-400 uppercase shrink-0">
                  {selectedEntity.type}
                </span>
                <span aria-hidden="true" className="text-[var(--zorg-text-muted)]">·</span>
                <span className="font-bold text-[var(--zorg-text-primary)]">{selectedEntity.data?.name}</span>
                <span className="text-[var(--zorg-text-muted)] hidden sm:inline truncate">
                  — {selectedEntity.data?.details}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    const type = selectedEntity.data?.name || '';
                    if (type.includes('Firewall')) setActiveSimulation('firewall');
                    else if (type.includes('Server')) setActiveSimulation('http');
                    else if (type.includes('Database')) setActiveSimulation('active_directory');
                    else if (type.includes('SOC')) setActiveSimulation('siem');
                    else setActiveSimulation('subnet_routing');
                  }}
                  className="px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <span>{isAr ? 'فتح المحاكي المخصص' : 'Launch Full Lab'}</span>
                  <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                </button>
                <button
                  onClick={() => {
                    clearSelection();
                    setFollowedPacketId(null);
                  }}
                  className="text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)] p-1 font-mono cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* Compact Live Activity Footer */}
          <div className="px-4 sm:px-5 py-2.5 bg-[var(--zorg-bg-surface)] border-t border-[var(--zorg-border-subtle)] flex items-center gap-3 overflow-x-auto no-scrollbar text-xs">
            <div className="flex items-center gap-1.5 shrink-0 font-mono font-semibold text-[var(--zorg-text-muted)]">
              <Activity className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400" />
              <span>{isAr ? 'السجل الحي:' : 'Live Stream:'}</span>
            </div>

            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
              {activityStream.map((item) => (
                <div
                  key={item.id}
                  className="text-[11px] font-mono whitespace-nowrap flex items-center gap-1.5 shrink-0 text-[var(--zorg-text-secondary)]"
                >
                  <span className="text-[var(--zorg-text-muted)] tabular-nums" dir="ltr">
                    {item.time}
                  </span>
                  <span
                    className={`font-bold ${
                      item.level === 'threat'
                        ? 'text-rose-500 dark:text-rose-400'
                        : item.level === 'warn'
                        ? 'text-amber-500 dark:text-amber-400'
                        : item.level === 'success'
                        ? 'text-emerald-500 dark:text-emerald-400'
                        : 'text-cyan-500 dark:text-cyan-400'
                    }`}
                  >
                    [{item.tag}]
                  </span>
                  <span>{isAr ? item.messageAr : item.messageEn}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Architectural Macro-Domains Directory */}
        <section className="space-y-4 pb-6">
          <div className="flex items-end justify-between border-b border-[var(--zorg-border-subtle)] pb-3">
            <div>
              <h2 className="text-lg font-bold text-[var(--zorg-text-primary)] flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-500 dark:text-cyan-400 shrink-0" />
                <span>{isAr ? 'نطاقات الكون السيبراني (10 Macro Domains)' : '10 Macro Cybersecurity Domains'}</span>
              </h2>
              <p className="text-xs text-[var(--zorg-text-muted)] mt-0.5">
                {isAr
                  ? 'انقر على أي نطاق لاستكشاف عوالمه ومختبراته التفاعلية'
                  : 'Select any domain to explore its interactive simulation worlds'}
              </p>
            </div>
            <button
              onClick={() => setActiveSimulation('explorer')}
              className="text-xs text-cyan-600 dark:text-cyan-400 hover:underline font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{isAr ? 'عرض كافة العوالم الـ 60' : 'View All 60 Worlds'}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {MACRO_DOMAINS.map((domain, idx) => (
              <button
                key={domain.id}
                onClick={() => {
                  setSelectedMacroDomainId(domain.id);
                  setActiveSimulation('explorer');
                }}
                className="zorg-card rounded-xl p-4 hover:border-cyan-500/50 transition-colors flex flex-col justify-between text-start group cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-[var(--zorg-text-muted)] mb-2 tabular-nums">
                    <span className="font-bold text-cyan-600 dark:text-cyan-400">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>
                      {domain.worldIds.length} {isAr ? 'عوالم' : 'Worlds'}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[var(--zorg-text-primary)] group-hover:text-cyan-500 dark:group-hover:text-cyan-300 transition-colors">
                    {isAr ? domain.nameAr : domain.nameEn}
                  </h3>
                  <p className="text-xs text-[var(--zorg-text-muted)] mt-1 line-clamp-2 leading-relaxed">
                    {isAr ? domain.subtitleAr : domain.subtitleEn}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
