import type { SimulationId } from '../stores/simulationStore';

export type ExamSkill = 'concept' | 'operations' | 'analysis';

export interface ExamOption {
  ar: string;
  en: string;
}

export interface ExamQuestion {
  id: string;
  skill: ExamSkill;
  promptAr: string;
  promptEn: string;
  options: ExamOption[];
  /** Index of the correct option in `options`. */
  correct: number;
  explainAr: string;
  explainEn: string;
}

export interface LabExam {
  labId: SimulationId;
  minutes: number;
  /** Minimum final score (0-100) that counts as a pass. */
  passMark: number;
  /** Share of the final score carried by the verified practical challenge, 0-1. */
  practicalWeight: number;
  questions: ExamQuestion[];
}

export const examQuestion = (
  id: string,
  skill: ExamSkill,
  prompt: [string, string],
  options: Array<[string, string]>,
  correct: number,
  explain: [string, string],
): ExamQuestion => ({
  id,
  skill,
  promptAr: prompt[0],
  promptEn: prompt[1],
  options: options.map(([ar, en]) => ({ ar, en })),
  correct,
  explainAr: explain[0],
  explainEn: explain[1],
});

export const buildExam = (
  labId: SimulationId,
  questions: ExamQuestion[],
  options: { minutes?: number; passMark?: number; practicalWeight?: number } = {},
): LabExam => ({
  labId,
  minutes: options.minutes ?? 8,
  passMark: options.passMark ?? 75,
  practicalWeight: options.practicalWeight ?? 0,
  questions,
});
