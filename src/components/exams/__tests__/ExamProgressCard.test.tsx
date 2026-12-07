// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { ExamProgressCard } from '../../landing/ExamProgressCard';
import { useExamStore, type ExamAttempt } from '../../../stores/examStore';
import { useSimulationStore } from '../../../stores/simulationStore';

const attempt = (labId: string, score: number, passed: boolean, finishedAt: number): ExamAttempt => ({
  id: `${labId}-${finishedAt}`,
  labId,
  startedAt: finishedAt - 60_000,
  finishedAt,
  durationMs: 60_000,
  theoryScore: 100,
  practicalScore: 100,
  score,
  correct: 4,
  total: 4,
  passed,
  timedOut: false,
  skills: {
    concept: { correct: 1, total: 1 },
    operations: { correct: 2, total: 2 },
    analysis: { correct: 1, total: 1 },
  },
  answers: [],
});

describe('ExamProgressCard', () => {
  beforeEach(() => {
    cleanup();
    localStorage.clear();
    useExamStore.setState({ attempts: {}, activeLabId: null, session: null });
    useSimulationStore.setState({ language: 'ar' });
    useExamStore.setState({ attempts: { active_directory: [attempt('active_directory', 92, true, 1_700_000_000_000)] } });
  });

  it('counts a passed lab and offers the certificate for its completed track', () => {
    render(<ExamProgressCard />);
    expect(screen.getByText('مركز الاختبارات')).toBeTruthy();
    expect(screen.getByText(/من 49/)).toBeTruthy();
    fireEvent.click(screen.getByTestId('certificate-identity'));
    expect(screen.getByText('شهادة إتمام مسار')).toBeTruthy();
    expect(screen.getByTestId('certificate-name')).toBeTruthy();
  });

  it('shows the honest empty state before any attempt', () => {
    cleanup();
    useExamStore.setState({ attempts: {} });
    render(<ExamProgressCard />);
    expect(screen.getByText('ابدأ أول اختبار')).toBeTruthy();
    expect(screen.queryByTestId('certificate-identity')).toBeNull();
  });

  it('lists the passed lab among recent attempts with its score', () => {
    render(<ExamProgressCard />);
    expect(screen.getAllByText('92').length).toBeGreaterThan(0);
    expect(screen.getAllByText('ناجح').length).toBeGreaterThan(0);
  });
});
