import React from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Cloud,
  Compass,
  Fingerprint,
  KeyRound,
  Layers3,
  Network,
  Play,
  Search,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useSimulationStore, SimulationId } from '../../stores/simulationStore';
import { CURRICULUM_LESSONS, CURRICULUM_MILESTONES } from '../../data/curriculumData';
import { MACRO_DOMAINS } from '../../data/universeData';
import { DomainAtlas } from './DomainAtlas';
import { ResumeLearningCard } from './ResumeLearningCard';
import { ExamProgressCard } from './ExamProgressCard';
import { MacroDomainId } from '../../types/universe';

type Workspace = {
  id: string;
  code: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  simulation: SimulationId;
  labelAr: string;
  labelEn: string;
  icon: LucideIcon;
};

const workspaces: Workspace[] = [
  {
    id: 'foundations',
    code: 'FOUNDATIONS',
    titleAr: 'الأساسيات والأنظمة',
    titleEn: 'Foundations & Systems',
    descriptionAr: 'افهم مبادئ أمن المعلومات، بنية الحاسوب، وأنظمة التشغيل من خلال تجارب واضحة.',
    descriptionEn: 'Build a strong base in information security, computer architecture, and operating systems.',
    simulation: 'cia_triad',
    labelAr: 'ابدأ من الأساس',
    labelEn: 'Start with the basics',
    icon: ShieldCheck,
  },
  {
    id: 'networking',
    code: 'NETWORK',
    titleAr: 'الشبكات والبنية التحتية',
    titleEn: 'Networks & Infrastructure',
    descriptionAr: 'استكشف حركة البيانات، البروتوكولات، التوجيه، وتقنيات الحماية الشبكية.',
    descriptionEn: 'Explore traffic flow, protocols, routing, and network protection.',
    simulation: 'subnet_routing',
    labelAr: 'مختبر الشبكات',
    labelEn: 'Network laboratory',
    icon: Network,
  },
  {
    id: 'identity',
    code: 'IDENTITY',
    titleAr: 'الأنظمة والهوية الرقمية',
    titleEn: 'Systems & Digital Identity',
    descriptionAr: 'تعرّف على Linux وWindows وإدارة الهوية والصلاحيات المؤسسية.',
    descriptionEn: 'Work with Linux, Windows, identity, and enterprise access management.',
    simulation: 'active_directory',
    labelAr: 'مختبر الهوية',
    labelEn: 'Identity laboratory',
    icon: Fingerprint,
  },
  {
    id: 'appsec',
    code: 'APPSEC',
    titleAr: 'أمن التطبيقات والويب',
    titleEn: 'Application & Web Security',
    descriptionAr: 'تعلّم كيف تُبنى التطبيقات الآمنة وكيف تُختبر ضوابط الويب وواجهات API.',
    descriptionEn: 'Learn secure application design and test web and API security controls.',
    simulation: 'appsec_api',
    labelAr: 'مختبر التطبيقات',
    labelEn: 'Application laboratory',
    icon: KeyRound,
  },
  {
    id: 'cloud',
    code: 'CLOUD',
    titleAr: 'السحابة والحاويات',
    titleEn: 'Cloud & Containers',
    descriptionAr: 'افهم بيئات السحابة والحاويات وكوبرنيتيس وسياسات الوصول والعزل.',
    descriptionEn: 'Explore cloud platforms, containers, Kubernetes, access policies, and isolation.',
    simulation: 'cloud',
    labelAr: 'مختبر السحابة',
    labelEn: 'Cloud laboratory',
    icon: Cloud,
  },
  {
    id: 'operations',
    code: 'SECOPS',
    titleAr: 'مركز العمليات والتحقيق',
    titleEn: 'Security Operations & Forensics',
    descriptionAr: 'حلّل التنبيهات والسجلات، وابنِ تصوراً واضحاً للاستجابة للحوادث الرقمية.',
    descriptionEn: 'Analyze alerts and logs, and learn structured digital incident response.',
    simulation: 'soc',
    labelAr: 'محطة العمليات',
    labelEn: 'Operations workstation',
    icon: Activity,
  },
];

const quickLinks = [
  { id: 'explorer' as SimulationId, ar: 'استكشف العوالم الستين', en: 'Explore 60 worlds', icon: Compass },
  { id: 'range' as SimulationId, ar: 'ادخل الميدان السيبراني', en: 'Enter the Cyber Range', icon: Layers3 },
  { id: 'paths' as SimulationId, ar: 'اختر مسارك المهني', en: 'Choose a career path', icon: Workflow },
  { id: 'glossary' as SimulationId, ar: 'ارجع إلى المعجم التقني', en: 'Open the technical glossary', icon: BookOpen },
];

const formatSimTime = (value: number) => {
  const total = Math.max(0, Math.floor(value || 0));
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

export const ZorgDashboard: React.FC = () => {
  const language = useSimulationStore((state) => state.language);
  const isAr = language === 'ar';
  const setActiveSimulation = useSimulationStore((state) => state.setActiveSimulation);
  const setIsSearchOpen = useSimulationStore((state) => state.setIsSearchOpen);
  const onboardingStep = useSimulationStore((state) => state.onboardingStep);
  const landingFirewallMode = useSimulationStore((state) => state.landingFirewallMode);
  const setLandingFirewallMode = useSimulationStore((state) => state.setLandingFirewallMode);
  const recordOnboardingAction = useSimulationStore((state) => state.recordOnboardingAction);
  const completeChallenge = useSimulationStore((state) => state.completeChallenge);
  const selectedEntity = useSimulationStore((state) => state.selectedEntity);
  const selectEntity = useSimulationStore((state) => state.selectEntity);
  const activeLessonId = useSimulationStore((state) => state.activeLessonId);
  const completedLessons = useSimulationStore((state) => state.completedLessons);
  const lessonProgress = useSimulationStore((state) => state.lessonProgress);
  const completedChallenges = useSimulationStore((state) => state.completedChallenges);
  const clockStatus = useSimulationStore((state) => state.clockStatus);
  const virtualTime = useSimulationStore((state) => state.virtualTime);
  const setSelectedMacroDomainId = useSimulationStore((state) => state.setSelectedMacroDomainId);

  const activeLesson = CURRICULUM_LESSONS[activeLessonId] || CURRICULUM_LESSONS['lesson-01-cia-triad'];
  const activeMilestone = CURRICULUM_MILESTONES.find((item) => item.id === activeLesson?.milestoneId);
  const totalLessons = Object.keys(CURRICULUM_LESSONS).length;
  const progress = Math.min(100, Math.round((completedLessons.length / Math.max(totalLessons, 1)) * 100));
  const lessonState = lessonProgress[activeLessonId];
  const lessonStarted = Boolean(
    lessonState &&
      (lessonState.currentStage > 0 || Object.keys(lessonState.checkedTaskSteps || {}).length > 0)
  );
  const domainCount = MACRO_DOMAINS.length;
  const worldCount = MACRO_DOMAINS.reduce((total, domain) => total + domain.worldIds.length, 0);
  const filledSegments = Math.round((progress / 100) * 20);

  const text = (ar: string, en: string) => (isAr ? ar : en);
  const Arrow = isAr ? ArrowLeft : ArrowRight;

  const handleFirewallModeChange = (mode: 'strict' | 'permissive' | 'block_all') => {
    setLandingFirewallMode(mode);
    if (onboardingStep === 2 && mode !== 'strict') {
      recordOnboardingAction('alter_policy');
      completeChallenge('orientation-guided-challenge', { success: true });
    }
  };

  const inspectFirewall = () => {
    selectEntity('node', 'fw-01', {
      name: text('جدار الحماية المحيطي', 'Perimeter Firewall'),
      details: text(
        'يتحكم في الاتصالات الواردة والصادرة وفق سياسة الشبكة.',
        'Controls inbound and outbound connections according to network policy.'
      ),
    });
    recordOnboardingAction('inspect_firewall');
  };

  const openDomain = (id: MacroDomainId) => {
    setSelectedMacroDomainId(id);
    setActiveSimulation('explorer');
  };

  return (
    <div className="atlas-dashboard flex-1 overflow-y-auto">
      <div className="atlas-container">
        <section className="atlas-hero">
          <div className="atlas-hero-copy">
            <span className="atlas-kicker">
              {text('ZORG ATLAS · الميدان السيبراني الوطني', 'ZORG ATLAS · NATIONAL CYBER RANGE')}
            </span>
            <h1>
              {text('تعلّم الأمن السيبراني', 'Learn cybersecurity')}
              <em>{text('بالتجربة، لا بالمشاهدة.', 'by doing, not observing.')}</em>
            </h1>
            <p>
              {text(
                'عشرة نطاقات وستون عالماً تفاعلياً في مساحة واحدة. اقرأ الفكرة، نفّذها داخل المختبر، ثم قِس أثر قرارك على الشبكة.',
                'Ten domains and sixty interactive worlds in a single space. Read the idea, run it inside the lab, then measure the impact of every decision.'
              )}
            </p>
            <div className="atlas-hero-actions">
              <button type="button" className="atlas-btn atlas-btn-primary" onClick={() => setActiveSimulation('lesson')}>
                <BookOpen size={17} />
                <span>{text('ابدأ الدرس الأول', 'Start the first lesson')}</span>
                <ArrowUpRight size={16} className={isAr ? 'rotate-90' : ''} />
              </button>
              <button type="button" className="atlas-btn atlas-btn-ghost" onClick={() => setActiveSimulation('range')}>
                <Compass size={17} />
                <span>{text('ادخل الميدان', 'Enter the range')}</span>
              </button>
            </div>
            <ul className="atlas-hero-facts">
              <li>
                <strong>{domainCount}</strong>
                <span>{text('نطاقات تدريبية', 'DOMAINS')}</span>
              </li>
              <li>
                <strong>{worldCount}</strong>
                <span>{text('عالماً تفاعلياً', 'WORLDS')}</span>
              </li>
              <li>
                <strong>{totalLessons}</strong>
                <span>{text('درساً منظماً', 'LESSONS')}</span>
              </li>
              <li>
                <strong>{progress}%</strong>
                <span>{text('إنجازك', 'YOUR PROGRESS')}</span>
              </li>
            </ul>
          </div>

          <DomainAtlas
            isAr={isAr}
            onSelectDomain={openDomain}
            onOpenAtlas={() => setActiveSimulation('explorer')}
            totalWorlds={worldCount}
          />
        </section>

        <section className="atlas-strip" aria-label={text('مؤشرات الجلسة', 'Session indicators')}>
          <div className="atlas-strip-cell">
            <span className="atlas-strip-label">{text('إنجاز المنهج', 'CURRICULUM')}</span>
            <span className="atlas-strip-value">
              <b>{progress}%</b>
              <small>{completedLessons.length}/{totalLessons}</small>
            </span>
            <div className="atlas-mini-track">
              <i style={{ width: `${Math.max(2, progress)}%` }} />
            </div>
          </div>
          <div className="atlas-strip-cell">
            <span className="atlas-strip-label">{text('الدرس الحالي', 'CURRENT LESSON')}</span>
            <span className="atlas-strip-value">
              <span style={{ fontSize: 13 }}>
                {isAr ? activeLesson.titleAr : activeLesson.titleEn}
              </span>
            </span>
          </div>
          <div className="atlas-strip-cell">
            <span className="atlas-strip-label">{text('المختبرات المنفّذة', 'LABS COMPLETED')}</span>
            <span className="atlas-strip-value">
              <b>{completedChallenges.length}</b>
              <small>{text('تحديث مباشر', 'LIVE')}</small>
            </span>
          </div>
          <div className="atlas-strip-cell">
            <span className="atlas-strip-label">{text('ساعة المحاكاة', 'SIM CLOCK')}</span>
            <span className="atlas-strip-value">
              <b style={{ fontSize: 17 }} dir="ltr">
                T+{formatSimTime(virtualTime)}
              </b>
              <small>
                {clockStatus === 'running'
                  ? text('تعمل', 'RUNNING')
                  : clockStatus === 'paused'
                  ? text('موقوفة', 'PAUSED')
                  : text('جاهزة', 'READY')}
              </small>
            </span>
          </div>
        </section>

        <section className="atlas-section">
          <div className="atlas-section-head">
            <div>
              <span className="atlas-kicker">{text('الأطلس', 'THE ATLAS')}</span>
              <h2 className="atlas-h2">
                {text('عشرة نطاقات. ستون عالماً. مسار واحد.', 'Ten domains. Sixty worlds. One path.')}
              </h2>
              <p>
                {text(
                  'كل نطاق مدخل مستقل إلى جانب من جوانب الأمن. ابدأ من الأساسيات، ثم توسّع بحسب مسارك.',
                  'Each domain is a self-contained entry point into one side of security. Start with the foundations, then expand along your path.'
                )}
              </p>
            </div>
            <button type="button" className="atlas-link" onClick={() => setActiveSimulation('explorer')}>
              {text('الأطلس الكامل', 'Full atlas')}
            </button>
          </div>

          <div className="atlas-index">
            {workspaces.map((workspace, index) => {
              const Icon = workspace.icon;
              return (
                <button
                  type="button"
                  key={workspace.id}
                  className="atlas-index-row"
                  onClick={() => setActiveSimulation(workspace.simulation)}
                >
                  <span className="atlas-index-num">{String(index + 1).padStart(2, '0')}</span>
                  <span className="atlas-index-icon">
                    <Icon size={19} strokeWidth={1.7} />
                  </span>
                  <span className="atlas-index-main">
                    <strong>{text(workspace.titleAr, workspace.titleEn)}</strong>
                    <span>{workspace.code}</span>
                  </span>
                  <span className="atlas-index-desc">{text(workspace.descriptionAr, workspace.descriptionEn)}</span>
                  <span className="atlas-index-arrow">
                    <Arrow size={15} />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="atlas-section">
          <div className="atlas-resume">
            <div className="atlas-resume-main">
              <span className="atlas-kicker">{text('تابع من حيث توقفت', 'CONTINUE WHERE YOU LEFT OFF')}</span>
              <h2 className="atlas-resume-title">
                {isAr ? activeLesson.titleAr : activeLesson.titleEn}
              </h2>
              <p className="atlas-resume-note">
                {isAr ? activeLesson.whyItMattersAr : activeLesson.whyItMattersEn}
              </p>
              <div className="atlas-resume-progress">
                <div className="atlas-resume-progress-head">
                  <span>{text('إنجاز المنهج الكامل', 'TOTAL CURRICULUM')}</span>
                  <b>{progress}%</b>
                </div>
                <div className="atlas-segments" aria-hidden="true">
                  {Array.from({ length: 20 }, (_, index) => (
                    <i key={index} className={index < filledSegments ? 'is-filled' : ''} />
                  ))}
                </div>
              </div>
            </div>
            <div className="atlas-resume-side">
              <dl className="atlas-resume-dossier">
                <div>
                  <dt>{text('المسار', 'TRACK')}</dt>
                  <dd>{activeMilestone ? (isAr ? activeMilestone.titleAr : activeMilestone.titleEn) : text('تأسيسي', 'Foundation')}</dd>
                </div>
                <div>
                  <dt>{text('الحالة', 'STATE')}</dt>
                  <dd>
                    {completedLessons.includes(activeLesson.id)
                      ? text('مكتمل', 'COMPLETE')
                      : lessonStarted
                      ? text('قيد التقدم', 'IN PROGRESS')
                      : text('جاهز للبدء', 'READY')}
                  </dd>
                </div>
                <div>
                  <dt>{text('الدروس المكتملة', 'COMPLETED')}</dt>
                  <dd dir="ltr">{completedLessons.length} / {totalLessons}</dd>
                </div>
              </dl>
              <button
                type="button"
                className="atlas-btn atlas-btn-primary"
                data-testid="hero-resume-learning-btn"
                onClick={() => setActiveSimulation('lesson')}
              >
                <span>{text(lessonStarted ? 'متابعة الدرس' : 'ابدأ الدرس', lessonStarted ? 'Continue lesson' : 'Start lesson')}</span>
                <ArrowUpRight size={16} />
              </button>
            </div>
          </div>
        </section>

        <section className="atlas-section">
          <ResumeLearningCard />
        </section>

        <section className="atlas-section">
          <ExamProgressCard />
        </section>

        <section className="atlas-section">
          <div className="atlas-section-head">
            <div>
              <span className="atlas-kicker">{text('دليل البداية', 'GETTING STARTED')}</span>
              <h2 className="atlas-h2">{text('ثلاث خطوات، لا أكثر.', 'Three steps, nothing more.')}</h2>
            </div>
            <button type="button" className="atlas-link" data-testid="zorg-first-step-btn" onClick={() => setActiveSimulation('cia_triad')}>
              {text('ابدأ الآن', 'Begin now')}
            </button>
          </div>
          <div className="atlas-steps">
            <article className="atlas-step">
              <span className="atlas-step-num">01 · {text('تعلّم', 'LEARN')}</span>
              <h3>{text('افهم الفكرة', 'Understand the idea')}</h3>
              <p>
                {text(
                  'افتح «ابدأ هنا»، واقرأ الهدف والشرح. لا تحتاج إلى أي إعداد مسبق.',
                  'Open “Start Here”, read the goal and the explanation. No setup required.'
                )}
              </p>
              <div className="atlas-step-icon"><BookOpen size={18} /></div>
            </article>
            <article className="atlas-step">
              <span className="atlas-step-num">02 · {text('نفّذ', 'RUN')}</span>
              <h3>{text('جرّبها في المختبر', 'Run it in the lab')}</h3>
              <p>
                {text(
                  'عند المهمة العملية، افتح المختبر المرتبط ونفّذ الخطوات بنفسك داخل المحاكاة.',
                  'At the practical task, open the linked lab and carry out the steps inside the simulation.'
                )}
              </p>
              <div className="atlas-step-icon"><Play size={18} /></div>
            </article>
            <article className="atlas-step">
              <span className="atlas-step-num">03 · {text('أثبت', 'PROVE')}</span>
              <h3>{text('أكمل وواصل', 'Complete and continue')}</h3>
              <p>
                {text(
                  'ارجع للدرس، أجب عن الأسئلة، ثم أكمل ليُحفظ تقدمك وتنتقل للدرس التالي.',
                  'Return to the lesson, answer the questions, then complete it so your progress is saved and the next lesson opens.'
                )}
              </p>
              <div className="atlas-step-icon"><ShieldCheck size={18} /></div>
            </article>
          </div>
        </section>

        <section className="atlas-section">
          <div className="atlas-console">
            <div className="atlas-console-copy">
              <span className="atlas-kicker">{text('محاكاة سريعة · اختيارية', 'QUICK SIMULATION · OPTIONAL')}</span>
              <h2>{text('كيف يتخذ جدار الحماية قراره؟', 'How does a firewall decide?')}</h2>
              <p>
                {text(
                  'تجربة جانبية من خطوتين: افحص العنصر، ثم غيّر السياسة ولاحظ الفرق. ليست شرطاً لإكمال المنهج.',
                  'A two-step side exercise: inspect the component, then change the policy and watch the difference. It is not required for the curriculum.'
                )}
              </p>
              <div className="atlas-console-steps">
                <span className={`atlas-console-step ${onboardingStep >= 2 ? 'is-complete' : 'is-current'}`}>
                  <i>1</i> {text('افحص', 'INSPECT')}
                </span>
                <span className="atlas-console-dash" />
                <span className={`atlas-console-step ${onboardingStep >= 3 ? 'is-complete' : onboardingStep === 2 ? 'is-current' : ''}`}>
                  <i>2</i> {text('غيّر السياسة', 'CHANGE POLICY')}
                </span>
              </div>
            </div>

            <div className="atlas-console-panel">
              <div className="atlas-console-bar">
                <span><i /> SANDBOX / FW-01</span>
                <span>{text('بيئة معزولة', 'ISOLATED')}</span>
              </div>
              <div className="atlas-console-body">
                {onboardingStep === 1 && (
                  <div className="atlas-console-prompt">
                    <b>01</b>
                    <strong>{text('اختر جدار الحماية المحيطي', 'Select the perimeter firewall')}</strong>
                    <small>{text('ابدأ بفحص العنصر في البيئة الافتراضية.', 'Start by inspecting the component in the virtual environment.')}</small>
                  </div>
                )}
                {onboardingStep === 2 && (
                  <div className="atlas-console-prompt">
                    <b>02</b>
                    <strong>{text('غيّر سياسة الجدار', 'Change the firewall policy')}</strong>
                    <small>{text('اختر سياسة مختلفة ولاحظ كيف يتغير سلوك الاتصال.', 'Choose a different policy and observe how connection behavior changes.')}</small>
                  </div>
                )}
                {onboardingStep >= 3 && (
                  <div className="atlas-console-prompt is-success">
                    <b>✓</b>
                    <strong>{text('تغيّر سلوك الدفاع المحيطي', 'Perimeter defense behavior changed')}</strong>
                    <small>{text('أكملت التجربة التمهيدية. واصل الآن إلى العوالم.', 'You completed the introductory exercise. Continue to the worlds.')}</small>
                  </div>
                )}

                <div className="atlas-console-controls">
                  <button
                    type="button"
                    data-testid="hero-node-firewall"
                    onClick={inspectFirewall}
                    className={`atlas-node-btn${selectedEntity?.id === 'fw-01' ? ' is-selected' : ''}`}
                  >
                    <ShieldCheck size={18} />
                    <span>
                      {text('جدار الحماية', 'Perimeter firewall')}
                      <br />
                      <small>{selectedEntity?.id === 'fw-01' ? text('تم الفحص', 'INSPECTED') : text('انقر للفحص', 'SELECT')}</small>
                    </span>
                  </button>
                  <div className="atlas-policy">
                    <button type="button" onClick={() => handleFirewallModeChange('strict')} className={landingFirewallMode === 'strict' ? 'is-selected' : ''}>
                      {text('صارم 443/53', 'Strict 443/53')}
                    </button>
                    <button type="button" onClick={() => handleFirewallModeChange('permissive')} className={landingFirewallMode === 'permissive' ? 'is-selected' : ''}>
                      {text('سماح واسع', 'Permissive')}
                    </button>
                    <button type="button" onClick={() => handleFirewallModeChange('block_all')} className={landingFirewallMode === 'block_all' ? 'is-selected' : ''}>
                      {text('حظر شامل', 'Block all')}
                    </button>
                  </div>
                </div>

                {selectedEntity?.id === 'fw-01' && (
                  <div className="atlas-inspector">
                    <span>{text('العنصر المحدد', 'SELECTED')}</span>
                    <strong>{text('جدار الحماية المحيطي', 'PERIMETER FIREWALL')}</strong>
                  </div>
                )}

                {onboardingStep >= 3 && (
                  <button type="button" className="atlas-console-finish" onClick={() => setActiveSimulation('explorer')}>
                    <span>{text('ابدأ رحلة التعلم في العوالم', 'Continue to the learning worlds')}</span>
                    <ArrowUpRight size={15} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="atlas-section">
          <div className="atlas-section-head">
            <div>
              <span className="atlas-kicker">{text('وصول سريع', 'QUICK ACCESS')}</span>
              <h2 className="atlas-h2">{text('أدواتك ومساراتك.', 'Your tools and pathways.')}</h2>
            </div>
          </div>
          <div className="atlas-quick">
            {quickLinks.map((link) => {
              const Icon = link.icon;
              return (
                <button type="button" className="atlas-quick-link" key={link.id} onClick={() => setActiveSimulation(link.id)}>
                  <span><Icon size={18} /></span>
                  <strong>{text(link.ar, link.en)}</strong>
                  <ArrowUpRight size={16} />
                </button>
              );
            })}
          </div>

          <footer className="atlas-footer">
            <span>ZORG ATLAS · {text('منصة المحاكاة والتدريب السيبراني', 'CYBERSECURITY SIMULATION & TRAINING')}</span>
            <button type="button" onClick={() => setIsSearchOpen(true)}>
              <Search size={13} /> {text('ابحث عن مختبر أو مفهوم', 'Search labs and concepts')}
            </button>
          </footer>
        </section>
      </div>
    </div>
  );
};
