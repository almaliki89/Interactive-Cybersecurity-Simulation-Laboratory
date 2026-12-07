import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Clock3, Lock, ShieldCheck, Timer, X } from 'lucide-react';
import { useSimulationStore } from '../../stores/simulationStore';
import { simulationRegistry } from '../../simulations/registry';
import { getLabExam } from '../../data/exams';
import {
  bestAttempt,
  formatRemaining,
  isPracticalComplete,
  useExamStore,
  type ExamAttempt,
} from '../../stores/examStore';
import type { SimulationId } from '../../stores/simulationStore';
import { useLabCompanionStore } from '../../stores/labCompanionStore';
import { ExamReport } from './ExamReport';

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

type Phase = 'intro' | 'exam' | 'report';

export const ExamRunner: React.FC = () => {
  const language = useSimulationStore((state) => state.language);
  const completedChallenges = useSimulationStore((state) => state.completedChallenges);
  const isAr = language === 'ar';

  const activeLabId = useExamStore((state) => state.activeLabId);
  const session = useExamStore((state) => state.session);
  const attempts = useExamStore((state) => state.attempts);
  const start = useExamStore((state) => state.start);
  const answer = useExamStore((state) => state.answer);
  const goTo = useExamStore((state) => state.goTo);
  const submit = useExamStore((state) => state.submit);
  const close = useExamStore((state) => state.close);

  const [phase, setPhase] = useState<Phase>('intro');
  const [lastAttempt, setLastAttempt] = useState<ExamAttempt | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const panelRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const submittedRef = useRef(false);

  const labId = activeLabId as SimulationId | null;
  const exam = labId ? getLabExam(labId) : undefined;
  const registration = labId ? simulationRegistry[labId] : undefined;
  const previousBest = useMemo(
    () => (labId ? bestAttempt(attempts, labId) : null),
    [attempts, labId],
  );
  const practicalDone = labId ? isPracticalComplete(labId, completedChallenges) : false;

  useEffect(() => {
    setPhase('intro');
    setLastAttempt(null);
    submittedRef.current = false;
  }, [activeLabId]);

  useEffect(() => {
    if (!session) return;
    setPhase('exam');
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [session]);

  useEffect(() => {
    if (!activeLabId) return;
    useLabCompanionStore.getState().close();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('exam-mode-open');
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    const first = panelRef.current?.querySelector<HTMLElement>('[data-exam-initial-focus]');
    first?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.classList.remove('exam-mode-open');
      restoreFocusRef.current?.focus?.();
      restoreFocusRef.current = null;
    };
  }, [activeLabId]);

  const remaining = session ? Math.max(0, session.endsAt - now) : 0;

  useEffect(() => {
    if (phase !== 'exam' || !session || submittedRef.current) return;
    if (remaining > 0) return;
    submittedRef.current = true;
    const attempt = submit({ timedOut: true });
    if (attempt) {
      setLastAttempt(attempt);
      setPhase('report');
    }
  }, [phase, remaining, session, submit]);

  if (!activeLabId || !exam || !registration) return null;

  const title = isAr ? registration.nameAr : registration.nameEn;
  const domain = registration.domain;

  const finish = (timedOut = false) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const attempt = submit({ timedOut });
    if (attempt) {
      setLastAttempt(attempt);
      setPhase('report');
    }
  };

  const question = session
    ? exam.questions.find((item) => item.id === session.order[session.current])
    : null;
  const selected = question && session ? session.answers[question.id] : undefined;
  const isLast = session ? session.current === session.order.length - 1 : false;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      if (phase === 'exam') return;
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
    <div className="exam-shell" data-testid="exam-runner">
      <div className="exam-backdrop" aria-hidden="true" />
      <div
        ref={panelRef}
        className="exam-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="exam-title"
        dir={isAr ? 'rtl' : 'ltr'}
        onKeyDown={handleKeyDown}
      >
        <div className="exam-head">
          <div className="exam-eyebrow">
            <span>{isAr ? 'مركز الاختبارات' : 'EXAM CENTRE'}</span>
            <span className="exam-domain">{domain}</span>
            {phase === 'exam' && (
              <span className={`exam-timer ${remaining <= 60_000 ? 'is-low' : ''}`} dir="ltr">
                <Timer size={13} aria-hidden="true" />
                {formatRemaining(remaining)}
              </span>
            )}
          </div>
          <h2 id="exam-title">{title}</h2>
          {phase !== 'exam' && (
            <button
              type="button"
              className="exam-close"
              onClick={close}
              aria-label={isAr ? 'إغلاق الاختبار' : 'Close the exam'}
              data-testid="exam-close"
              data-exam-initial-focus
            >
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="exam-body">
          {phase === 'intro' && (
            <div className="exam-intro">
              <p className="exam-lead">
                {isAr
                  ? 'اختبار قصير على هذا المختبر: أسئلة مقفلة، وقت محدد، ولا تلميحات. النتيجة تُحفظ في سجلك مع تقرير بما أخطأت فيه.'
                  : 'A short exam on this lab: locked questions, a fixed clock and no hints. The result is saved with a report of what you missed.'}
              </p>
              <ul className="exam-rules">
                <li>
                  <Lock size={14} aria-hidden="true" />
                  <span>
                    {isAr
                      ? 'دليل المختبر مغلق أثناء الاختبار، ولا يمكن الرجوع لسؤال سابق.'
                      : 'The lab guide stays closed during the exam, and no question can be revisited.'}
                  </span>
                </li>
                <li>
                  <Clock3 size={14} aria-hidden="true" />
                  <span>
                    {isAr
                      ? `${exam.questions.length} أسئلة في ${exam.minutes} دقائق، ثم تسليم تلقائي.`
                      : `${exam.questions.length} questions in ${exam.minutes} minutes, then automatic submission.`}
                  </span>
                </li>
                <li>
                  <ShieldCheck size={14} aria-hidden="true" />
                  <span>
                    {exam.practicalWeight > 0
                      ? isAr
                        ? `حد النجاح ${exam.passMark}، والجزء العملي يحمل ${Math.round(exam.practicalWeight * 100)}٪ ويتحقق من تحدي المختبر${practicalDone ? ' (أنجزته فعلاً).' : ' ولم تُنجزه بعد.'}`
                        : `Pass mark ${exam.passMark}; the practical half carries ${Math.round(exam.practicalWeight * 100)}% and reads the lab challenge${practicalDone ? ' (already completed).' : ', not yet completed.'}`
                      : isAr
                        ? `حد النجاح ${exam.passMark}، والدرجة من الأسئلة فقط.`
                        : `Pass mark ${exam.passMark}; the score comes from the questions alone.`}
                  </span>
                </li>
              </ul>

              {previousBest && (
                <p className="exam-previous" data-testid="exam-previous">
                  {isAr ? 'أفضل نتيجة سابقة: ' : 'Best previous score: '}
                  <b dir="ltr">{previousBest.score}</b>
                  {previousBest.passed ? (isAr ? ' — ناجح' : ' — passed') : isAr ? ' — دون الحد' : ' — below the mark'}
                  <span>
                    {isAr
                      ? ` (${(attempts[activeLabId] ?? []).length} محاولة مسجلة)`
                      : ` (${(attempts[activeLabId] ?? []).length} logged attempts)`}
                  </span>
                </p>
              )}

              <button
                type="button"
                className="exam-primary exam-start"
                onClick={() => {
                  submittedRef.current = false;
                  start(activeLabId, exam);
                }}
                data-testid="exam-start"
              >
                {isAr ? 'ابدأ الاختبار' : 'Start the exam'}
                <ArrowRight size={16} className={isAr ? 'rotate-180' : ''} aria-hidden="true" />
              </button>
            </div>
          )}

          {phase === 'exam' && session && question && (
            <div className="exam-question" data-testid="exam-question">
              <div className="exam-progress">
                <span dir="ltr">
                  {session.current + 1}/{session.order.length}
                </span>
                <span className="exam-progress-track">
                  <i style={{ width: `${Math.round(((session.current + 1) / session.order.length) * 100)}%` }} />
                </span>
              </div>
              <p className="exam-prompt">{isAr ? question.promptAr : question.promptEn}</p>
              <div className="exam-options" role="group" aria-label={isAr ? 'الخيارات' : 'Options'}>
                {question.options.map((option, index) => (
                  <button
                    key={`${question.id}-${index}`}
                    type="button"
                    className={`exam-option ${selected === index ? 'is-selected' : ''}`}
                    aria-pressed={selected === index}
                    onClick={() => answer(question.id, index)}
                    data-testid={`exam-option-${index}`}
                  >
                    <span className="exam-option-key" aria-hidden="true">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span>{isAr ? option.ar : option.en}</span>
                  </button>
                ))}
              </div>
              <div className="exam-foot">
                <span className="exam-hint">
                  {selected === undefined
                    ? isAr
                      ? 'اختر إجابة للمتابعة.'
                      : 'Pick an answer to continue.'
                    : isAr
                      ? 'لا يمكن تعديل الإجابة بعد المتابعة.'
                      : 'The answer locks once you continue.'}
                </span>
                <button
                  type="button"
                  className="exam-primary"
                  disabled={selected === undefined}
                  onClick={() => {
                    if (isLast) finish(false);
                    else goTo(session.current + 1);
                  }}
                  data-testid="exam-next"
                >
                  {isLast
                    ? isAr
                      ? 'سلّم الاختبار'
                      : 'Submit'
                    : isAr
                      ? 'التالي'
                      : 'Next'}
                </button>
              </div>
            </div>
          )}

          {phase === 'report' && lastAttempt && (
            <ExamReport
              attempt={lastAttempt}
              exam={exam}
              isAr={isAr}
              onRetry={() => {
                submittedRef.current = false;
                setLastAttempt(null);
                setPhase('intro');
              }}
              onClose={close}
            />
          )}
        </div>
      </div>
    </div>
  );
};
