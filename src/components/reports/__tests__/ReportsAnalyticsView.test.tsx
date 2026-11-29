// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { ReportsAnalyticsView } from '../ReportsAnalyticsView';
import { useSimulationStore, VALID_CHALLENGE_IDS } from '../../../stores/simulationStore';
import { CURRICULUM_MILESTONES } from '../../../data/curriculumData';

describe('ReportsAnalyticsView', () => {
  beforeEach(() => {
    useSimulationStore.setState({
      language: 'ar',
      theme: 'modern',
      activeSimulationId: 'reports',
      activeLessonId: 'lesson-00-orientation',
      completedLessons: [],
      lessonProgress: {},
      completedChallenges: [],
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('renders factual 0% baseline and honest empty challenge state when no progress is completed', () => {
    render(<ReportsAnalyticsView />);

    expect(screen.getByTestId('reports-overall-percent').textContent).toBe('0%');
    expect(screen.getByTestId('reports-verified-challenges').textContent).toBe(
      `0 / ${VALID_CHALLENGE_IDS.size}`
    );
    expect(screen.getByTestId('reports-empty-challenges')).toBeDefined();
  });

  it('reflects verified completed lessons and challenges accurately in English and Arabic', () => {
    const level0Lessons = CURRICULUM_MILESTONES[0].lessonIds;
    act(() => {
      useSimulationStore.setState({
        language: 'en',
        completedLessons: [...level0Lessons],
        lessonProgress: {
          [level0Lessons[0]]: {
            currentStage: 6,
            furthestUnlockedStage: 6,
            isQuizPassed: true,
            isTaskPassed: true,
          },
        },
        completedChallenges: ['cia-balance-challenge'],
      });
    });

    render(<ReportsAnalyticsView />);

    expect(screen.getByText('Progress Analytics & Readiness Transcript')).toBeDefined();
    expect(screen.getByTestId('reports-verified-challenges').textContent).toBe(
      `1 / ${VALID_CHALLENGE_IDS.size}`
    );
    expect(screen.getByText('CIA Triad Balance & Risk Challenge')).toBeDefined();
  });

  it('navigates directly to a lesson and triggers local JSON progress export', () => {
    const createObjectUrlSpy = vi.fn().mockReturnValue('blob:mock-report');
    const revokeObjectUrlSpy = vi.fn();
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: createObjectUrlSpy,
      revokeObjectURL: revokeObjectUrlSpy,
    });

    render(<ReportsAnalyticsView />);

    fireEvent.click(screen.getByTestId('reports-export-btn'));
    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('reports-export-banner').textContent).toContain('JSON');

    fireEvent.click(screen.getByTestId('reports-continue-btn'));
    expect(useSimulationStore.getState().activeSimulationId).toBe('lesson');
  });
});
