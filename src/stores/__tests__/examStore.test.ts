// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  EXAM_MAX_ATTEMPTS,
  EXAM_STORE_KEY,
  bestAttempt,
  examStats,
  finalScore,
  formatRemaining,
  isPracticalComplete,
  labChallengeIds,
  practicalScoreFor,
  readExamStorage,
  remainingMs,
  scoreAnswers,
  shuffledQuestionIds,
  useExamStore,
  type ExamAttempt,
} from '../examStore';
import { useSimulationStore } from '../simulationStore';
import { LAB_EXAMS, EXAM_LAB_IDS, EXAM_LAB_COUNT, EXAM_QUESTION_COUNT, getLabExam } from '../../data/exams';
import { simulationRegistry } from '../../simulations/registry';
import type { LabExam } from '../../data/examSchema';
import { DOMAIN_LABEL, type DomainKey } from '../../data/domainLabels';

const REGISTERED_LABS = (Object.values(simulationRegistry) as Array<{ id: string; category?: string }>)
  .filter((entry) => entry.category === 'lab')
  .map((entry) => entry.id);

const resetExamStore = () => {
  useExamStore.setState({ attempts: {}, activeLabId: null, session: null });
  localStorage.clear();
};

describe('Exam bank: coverage and shape', () => {
  it('has exactly one exam for every registered lab', () => {
    expect(EXAM_LAB_COUNT).toBe(REGISTERED_LABS.length);
    expect(new Set(EXAM_LAB_IDS).size).toBe(EXAM_LAB_IDS.length);
    for (const labId of REGISTERED_LABS) {
      expect(getLabExam(labId as never), `missing exam for ${labId}`).toBeDefined();
    }
  });

  it('gives every exam at least four questions with bilingual text', () => {
    for (const labId of EXAM_LAB_IDS) {
      const exam = LAB_EXAMS[labId] as LabExam;
      expect(exam.questions.length, `${labId} question count`).toBeGreaterThanOrEqual(4);
      expect(exam.minutes, `${labId} minutes`).toBeGreaterThanOrEqual(5);
      expect(exam.passMark, `${labId} pass mark`).toBeGreaterThanOrEqual(50);
      expect(exam.passMark).toBeLessThanOrEqual(100);
      for (const question of exam.questions) {
        expect(question.promptAr.trim().length, `${question.id} promptAr`).toBeGreaterThan(10);
        expect(question.promptEn.trim().length, `${question.id} promptEn`).toBeGreaterThan(10);
        expect(question.explainAr.trim().length, `${question.id} explainAr`).toBeGreaterThan(10);
        expect(question.explainEn.trim().length, `${question.id} explainEn`).toBeGreaterThan(10);
        expect(question.options.length, `${question.id} options`).toBeGreaterThanOrEqual(3);
        expect(question.correct).toBeGreaterThanOrEqual(0);
        expect(question.correct).toBeLessThan(question.options.length);
        for (const option of question.options) {
          expect(option.ar.trim().length, `${question.id} option ar`).toBeGreaterThan(0);
          expect(option.en.trim().length, `${question.id} option en`).toBeGreaterThan(0);
        }
        const arabicTexts = question.options.map((option) => option.ar.trim());
        expect(new Set(arabicTexts).size, `${question.id} duplicated option text`).toBe(question.options.length);
      }
    }
  });

  it('keeps question ids unique across the whole bank', () => {    const ids = EXAM_LAB_IDS.flatMap((labId) => (LAB_EXAMS[labId] as LabExam).questions.map((q) => q.id));
    expect(ids.length).toBe(EXAM_QUESTION_COUNT);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('labels every lab domain so no lab is hidden from the progress card', () => {
    const domains = new Set(
      (Object.values(simulationRegistry) as Array<{ domain?: string; category?: string }>)
        .filter((entry) => entry.category === 'lab')
        .map((entry) => entry.domain),
    );
    for (const domain of domains) {
      expect(domain, `missing label for domain ${domain}`).toBeTruthy();
      expect(DOMAIN_LABEL[domain as DomainKey], `missing label for domain ${domain}`).toBeDefined();
    }
  });
});

describe('Exam scoring', () => {
  const exam = getLabExam('tcp' as never) as LabExam;

  it('scores all-correct answers at 100 and records skill totals', () => {
    const answers = Object.fromEntries(exam.questions.map((question) => [question.id, question.correct]));
    const result = scoreAnswers(exam.questions, answers);
    expect(result.score).toBe(100);
    expect(result.correct).toBe(exam.questions.length);
    const skillTotal = Object.values(result.skills).reduce((sum, entry) => sum + entry.total, 0);
    expect(skillTotal).toBe(exam.questions.length);
  });

  it('treats unanswered questions as wrong rather than skipping them', () => {
    const result = scoreAnswers(exam.questions, {});
    expect(result.correct).toBe(0);
    expect(result.score).toBe(0);
    expect(result.total).toBe(exam.questions.length);
    expect(result.answers.every((answer) => answer.choice === -1 && !answer.correct)).toBe(true);
  });

  it('rounds a three-of-four run to 75 and marks the wrong answer', () => {
    const [first, second, third, fourth] = exam.questions;
    const answers: Record<string, number> = {
      [first.id]: first.correct,
      [second.id]: second.correct,
      [third.id]: third.correct,
      [fourth.id]: (fourth.correct + 1) % fourth.options.length,
    };
    const result = scoreAnswers(exam.questions, answers);
    expect(result.score).toBe(75);
    expect(result.answers.filter((answer) => answer.correct)).toHaveLength(3);
  });

  it('blends the verified practical half only when a weight exists', () => {
    expect(finalScore(80, 100, 0.3)).toBe(86);
    expect(finalScore(80, 0, 0.3)).toBe(56);
    expect(finalScore(80, null, 0.3)).toBe(80);
    expect(finalScore(80, 100, 0)).toBe(80);
  });
});

describe('Exam clock helpers', () => {
  it('clamps remaining time at zero and formats mm:ss', () => {
    expect(remainingMs({ endsAt: 1_000 }, 400)).toBe(600);
    expect(remainingMs({ endsAt: 1_000 }, 5_000)).toBe(0);
    expect(formatRemaining(0)).toBe('00:00');
    expect(formatRemaining(65_000)).toBe('01:05');
    expect(formatRemaining(600_000)).toBe('10:00');
  });

  it('shuffles deterministically for the same seed and keeps every id', () => {
    const ids = ['a', 'b', 'c', 'd', 'e'];
    const questions = ids.map((id) => ({ id })) as unknown as LabExam['questions'];
    const first = shuffledQuestionIds(questions, 'seed-one');
    const again = shuffledQuestionIds(questions, 'seed-one');
    expect(first).toEqual(again);
    expect([...first].sort()).toEqual(ids);
    const other = shuffledQuestionIds(questions, 'seed-two');
    expect(other).not.toEqual(first);
  });
});

describe('Practical verification', () => {
  it('maps at least one challenge to a hands-on lab and reports incompletion honestly', () => {
    const challenges = labChallengeIds('forensics');
    expect(challenges.length).toBeGreaterThan(0);
    expect(isPracticalComplete('forensics', [])).toBe(false);
    expect(practicalScoreFor('forensics', [])).toBe(0);
    expect(isPracticalComplete('forensics', challenges)).toBe(true);
    expect(practicalScoreFor('forensics', challenges)).toBe(100);
  });

  it('returns null practical score for labs with no registered challenge', () => {
    expect(labChallengeIds('reporting')).toHaveLength(0);
    expect(practicalScoreFor('reporting', [])).toBeNull();
  });
});

describe('Exam store: sessions, attempts and persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    resetExamStore();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-07T09:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts a session with every question once and a fixed end time', () => {
    const store = useExamStore.getState();
    store.start('tcp');
    const session = useExamStore.getState().session;
    const exam = getLabExam('tcp' as never) as LabExam;
    expect(session).not.toBeNull();
    expect(session!.order).toHaveLength(exam.questions.length);
    expect([...session!.order].sort()).toEqual(exam.questions.map((q) => q.id).sort());
    expect(session!.endsAt - session!.startedAt).toBe(exam.minutes * 60_000);
  });

  it('records an attempt, persists it and reports pass against the pass mark', () => {
    const exam = getLabExam('subnetting' as never) as LabExam;
    useExamStore.getState().start('subnetting');
    for (const question of exam.questions) {
      useExamStore.getState().answer(question.id, question.correct);
    }
    const attempt = useExamStore.getState().submit();
    expect(attempt).not.toBeNull();
    expect(attempt!.score).toBe(100);
    expect(attempt!.passed).toBe(true);
    expect(attempt!.timedOut).toBe(false);
    expect(useExamStore.getState().session).toBeNull();

    const stored = JSON.parse(localStorage.getItem(EXAM_STORE_KEY) as string);
    expect(stored.attempts.subnetting).toHaveLength(1);
    expect(stored.attempts.subnetting[0].score).toBe(100);
    expect(readExamStorage().attempts.subnetting[0].score).toBe(100);
  });

  it('holds a practical lab below the mark until the challenge is verified, then passes it', () => {
    const exam = getLabExam('tcp' as never) as LabExam;
    const takePerfectTheoryRun = () => {
      useExamStore.getState().start('tcp');
      for (const question of exam.questions) {
        useExamStore.getState().answer(question.id, question.correct);
      }
      return useExamStore.getState().submit()!;
    };

    const withoutPractice = takePerfectTheoryRun();
    expect(withoutPractice.theoryScore).toBe(100);
    expect(withoutPractice.practicalScore).toBe(0);
    expect(withoutPractice.score).toBe(70);
    expect(withoutPractice.passed).toBe(false);

    useSimulationStore.setState({ completedChallenges: labChallengeIds('tcp') });
    const withPractice = takePerfectTheoryRun();
    expect(withPractice.practicalScore).toBe(100);
    expect(withPractice.score).toBe(100);
    expect(withPractice.passed).toBe(true);
    useSimulationStore.setState({ completedChallenges: [] });
  });

  it('fails a below-mark attempt and counts the verified practical weight', () => {
    const exam = getLabExam('forensics' as never) as LabExam;
    const challenges = labChallengeIds('forensics');
    useSimulationStore.setState({ completedChallenges: challenges });

    useExamStore.getState().start('forensics');
    exam.questions.forEach((question, index) => {
      const choice = index < 2 ? question.correct : (question.correct + 1) % question.options.length;
      useExamStore.getState().answer(question.id, choice);
    });
    const attempt = useExamStore.getState().submit();
    expect(attempt!.theoryScore).toBe(50);
    expect(attempt!.practicalScore).toBe(100);
    expect(attempt!.score).toBe(65);
    expect(finalScore(50, 100, exam.practicalWeight)).toBe(attempt!.score);
    expect(attempt!.passed).toBe(false);
    useSimulationStore.setState({ completedChallenges: [] });
  });

  it('marks a run that hits the clock and still saves the answers given', () => {
    const exam = getLabExam('dns' as never) as LabExam;
    useExamStore.getState().start('dns');
    useExamStore.getState().answer(exam.questions[0].id, exam.questions[0].correct);
    const attempt = useExamStore.getState().submit({ timedOut: true });
    expect(attempt!.timedOut).toBe(true);
    expect(attempt!.correct).toBe(1);
    expect(attempt!.answers).toHaveLength(exam.questions.length);
  });

  it('keeps best score and summary statistics across attempts', () => {
    const exam = getLabExam('subnetting' as never) as LabExam;
    useExamStore.getState().start('subnetting');
    useExamStore.getState().answer(exam.questions[0].id, exam.questions[0].correct);
    useExamStore.getState().submit();

    useExamStore.getState().start('subnetting');
    for (const question of exam.questions) {
      useExamStore.getState().answer(question.id, question.correct);
    }
    useExamStore.getState().submit();

    const attempts = useExamStore.getState().attempts;
    expect(attempts.subnetting).toHaveLength(2);
    expect(bestAttempt(attempts, 'subnetting')!.score).toBe(100);
    const stats = examStats(attempts);
    expect(stats.taken).toBe(1);
    expect(stats.passed).toBe(1);
    expect(stats.average).toBe(100);
  });

  it('caps the stored attempts per lab and can reset one lab', () => {
    const exam = getLabExam('udp' as never) as LabExam;
    for (let run = 0; run < EXAM_MAX_ATTEMPTS + 3; run += 1) {
      useExamStore.getState().start('udp');
      useExamStore.getState().answer(exam.questions[0].id, exam.questions[0].correct);
      useExamStore.getState().submit();
    }
    expect(useExamStore.getState().attempts.udp).toHaveLength(EXAM_MAX_ATTEMPTS);
    useExamStore.getState().resetLab('udp');
    expect(useExamStore.getState().attempts.udp).toBeUndefined();
  });

  it('refuses to start an unknown lab and clears the session on close', () => {
    useExamStore.getState().start('not-a-lab');
    expect(useExamStore.getState().session).toBeNull();
    useExamStore.getState().start('tcp');
    useExamStore.getState().close();
    expect(useExamStore.getState().session).toBeNull();
    expect(useExamStore.getState().activeLabId).toBeNull();
  });
});

describe('Exam storage safety', () => {
  it('recovers from corrupt persisted data', () => {
    localStorage.setItem(EXAM_STORE_KEY, '{not json');
    expect(readExamStorage().attempts).toEqual({});
  });

  it('ignores a payload without a usable attempts map', () => {
    localStorage.setItem(EXAM_STORE_KEY, JSON.stringify({ attempts: 'nope' }));
    expect(readExamStorage().attempts).toEqual({});
  });
});

describe('Exam attempt type guard', () => {
  it('keeps a well-formed attempt readable by bestAttempt', () => {
    const attempt: ExamAttempt = {
      id: 'x-1',
      labId: 'tcp',
      startedAt: 0,
      finishedAt: 1000,
      durationMs: 1000,
      theoryScore: 75,
      practicalScore: null,
      score: 75,
      correct: 3,
      total: 4,
      passed: true,
      timedOut: false,
      skills: {
        concept: { correct: 1, total: 1 },
        operations: { correct: 1, total: 2 },
        analysis: { correct: 1, total: 1 },
      },
      answers: [],
    };
    expect(bestAttempt({ tcp: [attempt] }, 'tcp')).toBe(attempt);
    expect(bestAttempt({}, 'tcp')).toBeNull();
  });
});
