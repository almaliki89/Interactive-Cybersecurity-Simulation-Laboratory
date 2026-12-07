import React, { useMemo, useState } from 'react';
import { Award, GraduationCap, Play, Printer, X } from 'lucide-react';
import { useSimulationStore } from '../../stores/simulationStore';
import type { SimulationId } from '../../stores/simulationStore';
import { simulationRegistry } from '../../simulations/registry';
import { EXAM_LAB_IDS } from '../../data/examIndex';
import { DOMAIN_KEYS, DOMAIN_LABEL, type DomainKey } from '../../data/domainLabels';
import { bestAttempt, examStats, useExamStore } from '../../stores/examStore';

const LEARNER_SLOT = 'zorg.exam.learner.v1';

const LAB_IDS = EXAM_LAB_IDS;

const readLearner = (): string => {
  try {
    return localStorage.getItem(LEARNER_SLOT) ?? '';
  } catch {
    return '';
  }
};

const certificateId = (domain: string, passedAt: number): string => {
  const base = `${domain}${passedAt}`.split('').reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) % 1_000_000, 7);
  return `ZORG-${domain.slice(0, 3).toUpperCase()}-${String(base).padStart(6, '0')}`;
};

export const ExamProgressCard: React.FC = () => {
  const language = useSimulationStore((state) => state.language);
  const setActiveSimulation = useSimulationStore((state) => state.setActiveSimulation);
  const attempts = useExamStore((state) => state.attempts);
  const openExam = useExamStore((state) => state.open);
  const isAr = language === 'ar';

  const [learner, setLearner] = useState(readLearner);
  const [certificate, setCertificate] = useState<{ domain: DomainKey; score: number; at: number } | null>(null);

  const stats = useMemo(() => examStats(attempts), [attempts]);

  const domains = useMemo(() => {
    return DOMAIN_KEYS
      .map((domain) => {
        const labs = LAB_IDS.filter((labId) => simulationRegistry[labId]?.domain === domain);
        const passed = labs.filter((labId) => bestAttempt(attempts, labId)?.passed);
        const taken = labs.filter((labId) => bestAttempt(attempts, labId) !== null);
        const scores = taken
          .map((labId) => bestAttempt(attempts, labId)?.score ?? 0)
          .filter((score) => score > 0);
        const average = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
        const lastPassed = passed
          .map((labId) => bestAttempt(attempts, labId)?.finishedAt ?? 0)
          .sort((a, b) => b - a)[0] ?? 0;
        return { domain, labs, passed, taken, average, lastPassed };
      })
      .filter((entry) => entry.labs.length > 0);
  }, [attempts]);

  const earned = domains.filter((entry) => entry.passed.length === entry.labs.length);
  const nextExam = useMemo(() => {
    const unfinished = domains
      .flatMap((entry) => entry.labs.filter((labId) => !bestAttempt(attempts, labId)?.passed))
      .sort();
    if (unfinished.length > 0) return unfinished[0];
    const neverTaken = LAB_IDS.find((labId) => bestAttempt(attempts, labId) === null);
    return neverTaken ?? LAB_IDS[0];
  }, [attempts, domains]);

  const recent = useMemo(() => {
    return Object.values(attempts)
      .flat()
      .sort((a, b) => b.finishedAt - a.finishedAt)
      .slice(0, 4);
  }, [attempts]);

  const saveLearner = (value: string) => {
    setLearner(value);
    try {
      localStorage.setItem(LEARNER_SLOT, value);
    } catch {
      // Storage unavailable: the name only lives for this view.
    }
  };

  const totalLabs = LAB_IDS.length;

  return (
    <div className="exam-center-card" data-testid="exam-center-card">
      <div className="exam-center-head">
        <div>
          <span className="atlas-kicker">
            <GraduationCap size={12} aria-hidden="true" />
            {isAr ? 'مركز الاختبارات' : 'EXAM CENTRE'}
          </span>
          <h2>{isAr ? 'قِس ما تعلّمته فعلاً.' : 'Measure what you actually learned.'}</h2>
          <p>
            {isAr
              ? `اختبار موقوت على كل مختبر، بدرجة من 100 وتقرير بما أخطأت فيه. مختبرات مختبرة: ${stats.taken} من ${totalLabs}.`
              : `A timed exam for every lab, scored out of 100 with a report of what you missed. Labs attempted: ${stats.taken} of ${totalLabs}.`}
          </p>
        </div>
        <span className="exam-center-stamp" aria-hidden="true">
          {isAr ? 'سجل محلي' : 'LOCAL LOG'}
        </span>
      </div>

      <dl className="exam-center-stats">
        <div>
          <dt>{isAr ? 'اختبارات مؤداة' : 'Attempted'}</dt>
          <dd dir="ltr">{stats.taken}</dd>
        </div>
        <div>
          <dt>{isAr ? 'ناجحة' : 'Passed'}</dt>
          <dd dir="ltr">{stats.passed}</dd>
        </div>
        <div>
          <dt>{isAr ? 'المتوسط' : 'Average'}</dt>
          <dd dir="ltr">{stats.average}</dd>
        </div>
        <div>
          <dt>{isAr ? 'شهادات' : 'Certificates'}</dt>
          <dd dir="ltr">{earned.length}</dd>
        </div>
      </dl>

      <div className="exam-center-body">
        <div className="exam-center-domains">
          <h3>{isAr ? 'تقدّمك حسب المجال' : 'Progress by domain'}</h3>
          <ul>
            {domains.map((entry) => {
              const ratio = entry.passed.length / entry.labs.length;
              const label = DOMAIN_LABEL[entry.domain][isAr ? 0 : 1];
              const complete = entry.passed.length === entry.labs.length;
              return (
                <li key={entry.domain}>
                  <span className="exam-center-domain-name">{label}</span>
                  <span className="exam-skill-track" aria-hidden="true">
                    <i style={{ width: `${Math.round(ratio * 100)}%` }} />
                  </span>
                  <span className="exam-center-domain-count" dir="ltr">
                    {entry.passed.length}/{entry.labs.length}
                  </span>
                  {complete && (
                    <button
                      type="button"
                      className="exam-center-cert-btn"
                      onClick={() => {
                        const at = entry.lastPassed || Date.now();
                        setCertificate({ domain: entry.domain, score: entry.average, at });
                      }}
                      data-testid={`certificate-${entry.domain}`}
                    >
                      <Award size={13} aria-hidden="true" />
                      {isAr ? 'الشهادة' : 'Certificate'}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="exam-center-recent">
          <h3>{isAr ? 'آخر المحاولات' : 'Recent attempts'}</h3>
          {recent.length === 0 ? (
            <p className="exam-center-empty">
              {isAr
                ? 'لا محاولات بعد. أول اختبار يستغرق ثماني دقائق ويعطيك تقريراً فورياً.'
                : 'No attempts yet. The first exam takes eight minutes and gives you a report at once.'}
            </p>
          ) : (
            <ul>
              {recent.map((attempt) => {
                const registration = simulationRegistry[attempt.labId as SimulationId];
                return (
                  <li key={attempt.id}>
                    <button
                      type="button"
                      className="exam-center-row"
                      onClick={() => {
                        setActiveSimulation(attempt.labId as SimulationId);
                        openExam(attempt.labId);
                      }}
                      aria-label={
                        isAr
                          ? `فتح اختبار ${registration?.nameAr ?? attempt.labId}`
                          : `Open the exam for ${registration?.nameEn ?? attempt.labId}`
                      }
                    >
                      <span className={`exam-center-score ${attempt.passed ? 'is-pass' : 'is-fail'}`} dir="ltr">
                        {attempt.score}
                      </span>
                      <span className="exam-center-row-main">
                        <strong>{isAr ? registration?.nameAr : registration?.nameEn}</strong>
                        <em dir="ltr">
                          {new Date(attempt.finishedAt).toLocaleDateString(isAr ? 'ar' : 'en', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </em>
                      </span>
                      <span className="exam-center-row-state">
                        {attempt.passed ? (isAr ? 'ناجح' : 'PASS') : isAr ? 'دون الحد' : 'BELOW'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="exam-center-foot">
        <button
          type="button"
          className="atlas-btn atlas-btn-primary"
          onClick={() => {
            setActiveSimulation(nextExam);
            openExam(nextExam);
          }}
          data-testid="exam-center-start"
        >
          <Play size={15} aria-hidden="true" />
          <span>
            {stats.taken === 0
              ? isAr
                ? 'ابدأ أول اختبار'
                : 'Start the first exam'
              : isAr
                ? 'الاختبار المقترح التالي'
                : 'Recommended next exam'}
          </span>
        </button>
        <span className="exam-center-foot-note">
          {isAr
            ? 'الشهادات تُصدر من سجل المحاولات الفعلي على هذا الجهاز، لا من زر.'
            : 'Certificates come from the real attempt log on this device, never from a button.'}
        </span>
      </div>

      {certificate && (
        <div className="cert-sheet-shell" role="dialog" aria-modal="true" aria-labelledby="cert-title">
          <div className="cert-sheet">
            <button
              type="button"
              className="exam-close"
              onClick={() => setCertificate(null)}
              aria-label={isAr ? 'إغلاق الشهادة' : 'Close the certificate'}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <span className="cert-eyebrow">{isAr ? 'شهادة إتمام مسار' : 'TRACK COMPLETION CERTIFICATE'}</span>
            <h3 id="cert-title">{DOMAIN_LABEL[certificate.domain][isAr ? 0 : 1]}</h3>
            <p className="cert-line">{isAr ? 'تشهد منصة ZORG أن' : 'ZORG ATLAS certifies that'}</p>
            <input
              className="cert-name"
              value={learner}
              onChange={(event) => saveLearner(event.target.value)}
              placeholder={isAr ? 'اكتب اسمك' : 'Type your name'}
              aria-label={isAr ? 'اسم المتعلم' : 'Learner name'}
              data-testid="certificate-name"
            />
            <p className="cert-line">
              {isAr
                ? `أكمل ${certificate.score ? 'اختبارات' : 'اختبارات'} هذا المسار بنجاح، بمتوسط ${certificate.score} من 100.`
                : `completed the exams of this track, with an average of ${certificate.score} out of 100.`}
            </p>
            <p className="cert-meta" dir="ltr">
              {certificateId(certificate.domain, certificate.at)} ·{' '}
              {new Date(certificate.at).toISOString().slice(0, 10)}
            </p>
            <button type="button" className="exam-primary cert-print" onClick={() => window.print()}>
              <Printer size={15} aria-hidden="true" />
              {isAr ? 'طباعة أو حفظ PDF' : 'Print or save as PDF'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
