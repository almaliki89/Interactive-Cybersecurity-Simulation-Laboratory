import { create } from 'zustand';
import type { ExamQuestion, ExamSkill, LabExam } from '../data/examSchema';
import { getLabExam } from '../data/exams';
import { useSimulationStore, CHALLENGE_TO_SIMULATION_MAP } from './simulationStore';
import type { SimulationId } from './simulationStore';

const EXAM_STORE_SLOT = 'zorg.exams.v1';
const MAX_ATTEMPTS_PER_LAB = 20;

export const SKILLS: ExamSkill[] = ['concept', 'operations', 'analysis'];

export interface ExamAnswer {
  questionId: string;
  choice: number;
  correct: boolean;
}

export interface SkillScore {
  correct: number;
  total: number;
}

export interface ExamAttempt {
  id: string;
  labId: string;
  startedAt: number;
  finishedAt: number;
  durationMs: number;
  theoryScore: number;
  practicalScore: number | null;
  score: number;
  correct: number;
  total: number;
  passed: boolean;
  timedOut: boolean;
  skills: Record<ExamSkill, SkillScore>;
  answers: ExamAnswer[];
}

export interface ExamSession {
  labId: string;
  exam: LabExam;
  startedAt: number;
  endsAt: number;
  order: string[];
  answers: Record<string, number>;
  current: number;
}

interface PersistedExamState {
  attempts: Record<string, ExamAttempt[]>;
}

export interface ExamState extends PersistedExamState {
  activeLabId: string | null;
  session: ExamSession | null;
  open: (labId: string) => void;
  close: () => void;
  start: (labId: string, exam?: LabExam, now?: number) => void;
  answer: (questionId: string, choice: number) => void;
  goTo: (index: number) => void;
  submit: (options?: { now?: number; timedOut?: boolean }) => ExamAttempt | null;
  resetLab: (labId: string) => void;
}

const EMPTY: PersistedExamState = { attempts: {} };

export const readExamStorage = (): PersistedExamState => {
  try {
    if (typeof localStorage === 'undefined') return { attempts: {} };
    const raw = localStorage.getItem(EXAM_STORE_SLOT);
    if (!raw) return { attempts: {} };
    const parsed = JSON.parse(raw) as Partial<PersistedExamState>;
    return parsed.attempts && typeof parsed.attempts === 'object'
      ? { attempts: parsed.attempts }
      : { attempts: {} };
  } catch {
    return { attempts: {} };
  }
};

const persist = (state: ExamState): void => {
  try {
    if (typeof localStorage === 'undefined') return;
    const payload: PersistedExamState = { attempts: state.attempts };
    localStorage.setItem(EXAM_STORE_SLOT, JSON.stringify(payload));
  } catch {
    // Storage may be unavailable (private mode); the run stays in memory.
  }
};

const seedFrom = (text: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const mulberry32 = (seed: number): (() => number) => {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Deterministic shuffle so every attempt on the same lab differs but tests can reproduce it. */
export const shuffledQuestionIds = (questions: ExamQuestion[], seedText: string): string[] => {
  const random = mulberry32(seedFrom(seedText));
  const ids = questions.map((question) => question.id);
  for (let i = ids.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
};

export interface TheoryResult {
  correct: number;
  total: number;
  score: number;
  skills: Record<ExamSkill, SkillScore>;
  answers: ExamAnswer[];
}

export const scoreAnswers = (
  questions: ExamQuestion[],
  answers: Record<string, number>,
): TheoryResult => {
  const skills: Record<ExamSkill, SkillScore> = {
    concept: { correct: 0, total: 0 },
    operations: { correct: 0, total: 0 },
    analysis: { correct: 0, total: 0 },
  };
  const evaluated: ExamAnswer[] = [];
  let correct = 0;

  for (const question of questions) {
    const choice = answers[question.id];
    const isCorrect = choice === question.correct;
    if (isCorrect) correct += 1;
    skills[question.skill].total += 1;
    if (isCorrect) skills[question.skill].correct += 1;
    evaluated.push({ questionId: question.id, choice: typeof choice === 'number' ? choice : -1, correct: isCorrect });
  }

  const total = questions.length;
  return {
    correct,
    total,
    score: total > 0 ? Math.round((correct / total) * 100) : 0,
    skills,
    answers: evaluated,
  };
};

/** Blends theory and verified practical work; without practical the theory score stands alone. */
export const finalScore = (
  theoryScore: number,
  practicalScore: number | null,
  practicalWeight: number,
): number => {
  if (practicalScore === null || practicalWeight <= 0) return theoryScore;
  const blended = theoryScore * (1 - practicalWeight) + practicalScore * practicalWeight;
  return Math.round(blended);
};

export const remainingMs = (session: Pick<ExamSession, 'endsAt'>, now = Date.now()): number =>
  Math.max(0, session.endsAt - now);

export const formatRemaining = (ms: number): string => {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

/** Challenge ids registered to a lab, newest map form included. */
export const labChallengeIds = (labId: string): string[] =>
  Object.entries(CHALLENGE_TO_SIMULATION_MAP)
    .filter(([, target]) =>
      Array.isArray(target) ? target.includes(labId as SimulationId) : target === labId,
    )
    .map(([challengeId]) => challengeId);

export const isPracticalComplete = (labId: string, completedChallenges: string[]): boolean => {
  const required = labChallengeIds(labId);
  if (required.length === 0) return false;
  return required.every((challengeId) => completedChallenges.includes(challengeId));
};

export const practicalScoreFor = (labId: string, completedChallenges: string[]): number | null =>
  labChallengeIds(labId).length === 0 ? null : isPracticalComplete(labId, completedChallenges) ? 100 : 0;

const currentPractical = (labId: string): { score: number | null; done: boolean } => {
  const completed = useSimulationStore.getState().completedChallenges;
  return { score: practicalScoreFor(labId, completed), done: isPracticalComplete(labId, completed) };
};

export const bestAttempt = (
  attempts: Record<string, ExamAttempt[]>,
  labId: string,
): ExamAttempt | null => {
  const list = attempts[labId] ?? [];
  if (list.length === 0) return null;
  return list.reduce((best, attempt) => (attempt.score > best.score ? attempt : best), list[0]);
};

export const examStats = (
  attempts: Record<string, ExamAttempt[]>,
): { taken: number; passed: number; average: number } => {
  const best = Object.keys(attempts)
    .map((labId) => bestAttempt(attempts, labId))
    .filter((attempt): attempt is ExamAttempt => attempt !== null);
  const passed = best.filter((attempt) => attempt.passed).length;
  const average = best.length > 0 ? Math.round(best.reduce((sum, a) => sum + a.score, 0) / best.length) : 0;
  return { taken: best.length, passed, average };
};

export const useExamStore = create<ExamState>((set, get) => ({
  ...readExamStorage(),
  activeLabId: null,
  session: null,

  open: (labId) => set({ activeLabId: labId, session: null }),
  close: () => set({ activeLabId: null, session: null }),

  start: (labId, examArg, now = Date.now()) => {
    const exam = examArg ?? getLabExam(labId as SimulationId);
    if (!exam) return;
    const previous = (get().attempts[labId] ?? []).length;
    const session: ExamSession = {
      labId,
      exam,
      startedAt: now,
      endsAt: now + exam.minutes * 60_000,
      order: shuffledQuestionIds(exam.questions, `${labId}:${previous}:${now}`),
      answers: {},
      current: 0,
    };
    set({ activeLabId: labId, session });
  },

  answer: (questionId, choice) =>
    set((state) => {
      if (!state.session) return state;
      return {
        session: {
          ...state.session,
          answers: { ...state.session.answers, [questionId]: choice },
        },
      };
    }),

  goTo: (index) =>
    set((state) => {
      if (!state.session) return state;
      const max = state.session.order.length - 1;
      return { session: { ...state.session, current: Math.max(0, Math.min(index, max)) } };
    }),

  submit: (options = {}) => {
    const { session } = get();
    if (!session) return null;
    const exam = session.exam;

    const now = options.now ?? Date.now();
    const theory = scoreAnswers(exam.questions, session.answers);
    const practical = exam.practicalWeight > 0 ? currentPractical(session.labId).score : null;
    const score = finalScore(theory.score, practical, exam.practicalWeight);
    const attempt: ExamAttempt = {
      id: `${session.labId}-${now}`,
      labId: session.labId,
      startedAt: session.startedAt,
      finishedAt: now,
      durationMs: Math.max(0, now - session.startedAt),
      theoryScore: theory.score,
      practicalScore: practical,
      score,
      correct: theory.correct,
      total: theory.total,
      passed: score >= exam.passMark,
      timedOut: Boolean(options.timedOut),
      skills: theory.skills,
      answers: theory.answers,
    };

    set((state) => {
      const existing = state.attempts[session.labId] ?? [];
      const next = [...existing, attempt].slice(-MAX_ATTEMPTS_PER_LAB);
      return {
        attempts: { ...state.attempts, [session.labId]: next },
        session: null,
        activeLabId: session.labId,
      };
    });
    persist(get());
    return attempt;
  },

  resetLab: (labId) => {
    set((state) => {
      const { [labId]: _removed, ...rest } = state.attempts;
      return { attempts: rest };
    });
    persist(get());
  },
}));

export const EXAM_STORE_KEY = EXAM_STORE_SLOT;
export const EXAM_MAX_ATTEMPTS = MAX_ATTEMPTS_PER_LAB;
