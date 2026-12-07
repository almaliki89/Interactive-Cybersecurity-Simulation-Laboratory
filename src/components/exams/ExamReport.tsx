import React from 'react';
import { CheckCircle2, RotateCcw, TriangleAlert, XCircle } from 'lucide-react';
import type { ExamAttempt } from '../../stores/examStore';
import type { ExamSkill, LabExam } from '../../data/examSchema';

const SKILL_LABEL: Record<ExamSkill, [string, string]> = {
  concept: ['المفاهيم', 'Concepts'],
  operations: ['التشغيل', 'Operations'],
  analysis: ['التحليل', 'Analysis'],
};

const formatDuration = (ms: number): string =>
  ms < 60_000 ? `${Math.max(1, Math.round(ms / 1000))}s` : `${Math.round(ms / 60_000)}m`;

interface ExamReportProps {
  attempt: ExamAttempt;
  exam: LabExam;
  isAr: boolean;
  onRetry: () => void;
  onClose: () => void;
}

export const ExamReport: React.FC<ExamReportProps> = ({ attempt, exam, isAr, onRetry, onClose }) => {
  const failed = attempt.answers.filter((answer) => !answer.correct);
  const practicalLabel =
    attempt.practicalScore === null
      ? isAr
        ? 'لا يوجد تطبيق مُتحقَّق لهذا المختبر؛ الدرجة من الأسئلة فقط.'
        : 'This lab has no verified practical check, so the score comes from the questions alone.'
      : attempt.practicalScore === 100
        ? isAr
          ? 'التطبيق العملي مُتحقَّق من حالة المحاكاة نفسها.'
          : 'The practical half is verified from the simulation state itself.'
        : isAr
          ? 'التطبيق العملي غير مُتحقَّق: لم تُكمل تحدي المختبر قبل الاختبار.'
          : 'Practical half not verified: the lab challenge was not completed before the exam.';

  return (
    <div className="exam-report" data-testid="exam-report">
      <div className={`exam-score ${attempt.passed ? 'is-pass' : 'is-fail'}`}>
        <span className="exam-score-value" dir="ltr" data-testid="exam-score">
          {attempt.score}
        </span>
        <span className="exam-score-max" dir="ltr">
          / 100
        </span>
        <span className="exam-score-state">
          {attempt.passed
            ? isAr
              ? 'نجحت'
              : 'Passed'
            : isAr
              ? 'لم تصل حد النجاح'
              : 'Below the pass mark'}
        </span>
        {attempt.timedOut && (
          <span className="exam-score-timeout">
            <TriangleAlert size={13} aria-hidden="true" />
            {isAr ? 'انتهى الوقت وسُلّم تلقائياً' : 'Time ran out, submitted automatically'}
          </span>
        )}
      </div>

      <dl className="exam-facts">
        <div>
          <dt>{isAr ? 'الأسئلة' : 'Questions'}</dt>
          <dd dir="ltr">
            {attempt.correct}/{attempt.total}
          </dd>
        </div>
        <div>
          <dt>{isAr ? 'حد النجاح' : 'Pass mark'}</dt>
          <dd dir="ltr">{exam.passMark}</dd>
        </div>
        <div>
          <dt>{isAr ? 'المدة' : 'Time used'}</dt>
          <dd dir="ltr">{formatDuration(attempt.durationMs)}</dd>
        </div>
        <div>
          <dt>{isAr ? 'الجزء العملي' : 'Practical'}</dt>
          <dd dir="ltr">{attempt.practicalScore === null ? '—' : attempt.practicalScore}</dd>
        </div>
      </dl>

      <p className="exam-practical-note">{practicalLabel}</p>

      <section className="exam-skills" aria-label={isAr ? 'النتيجة حسب المهارة' : 'Score by skill'}>
        {(Object.keys(SKILL_LABEL) as ExamSkill[]).map((skill) => {
          const entry = attempt.skills[skill];
          const ratio = entry.total > 0 ? entry.correct / entry.total : 0;
          return (
            <div key={skill} className="exam-skill">
              <span>{SKILL_LABEL[skill][isAr ? 0 : 1]}</span>
              <span className="exam-skill-track">
                <i style={{ width: `${Math.round(ratio * 100)}%` }} />
              </span>
              <b dir="ltr">
                {entry.correct}/{entry.total}
              </b>
            </div>
          );
        })}
      </section>

      {failed.length > 0 && (
        <section className="exam-review" aria-labelledby="exam-review-title">
          <h3 id="exam-review-title">{isAr ? 'مراجعة الأخطاء' : 'Review your misses'}</h3>
          <ul>
            {failed.map((answer) => {
              const question = exam.questions.find((item) => item.id === answer.questionId);
              if (!question) return null;
              return (
                <li key={answer.questionId}>
                  <p className="exam-review-prompt">{isAr ? question.promptAr : question.promptEn}</p>
                  <p className="exam-review-correct">
                    <CheckCircle2 size={14} aria-hidden="true" />
                    <span>{isAr ? question.options[question.correct].ar : question.options[question.correct].en}</span>
                  </p>
                  <p className="exam-review-why">{isAr ? question.explainAr : question.explainEn}</p>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {failed.length === 0 && (
        <p className="exam-perfect">
          <CheckCircle2 size={15} aria-hidden="true" />
          {isAr ? 'كل الإجابات صحيحة؛ لا أخطاء للمراجعة.' : 'Every answer was correct; there is nothing to review.'}
        </p>
      )}

      <div className="exam-report-foot">
        <button type="button" className="exam-secondary" onClick={onClose} data-testid="exam-close">
          <XCircle size={15} aria-hidden="true" />
          {isAr ? 'إغلاق' : 'Close'}
        </button>
        <button type="button" className="exam-primary" onClick={onRetry}>
          <RotateCcw size={15} aria-hidden="true" />
          {isAr ? 'محاولة أخرى' : 'Try again'}
        </button>
      </div>
    </div>
  );
};
