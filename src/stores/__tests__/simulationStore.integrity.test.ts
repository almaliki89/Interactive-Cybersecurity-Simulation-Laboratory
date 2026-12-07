// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import {
  useSimulationStore,
  LESSON_SEQUENCE,
  VALID_CHALLENGE_IDS,
  VALID_CURRICULUM_LESSON_IDS,
  safeParseCompletedChallenges,
  safeParseLessonProgress,
  clearChallengeValidators,
  isSimulationId,
  simulationIdFromHash,
} from '../simulationStore';
import {
  validateCiaControls,
  calculateCiaHealth,
} from '../../simulations/foundations/CiaTriadSimulation';
import { simulationRegistry } from '../../simulations/registry';
import { getLabGuide } from '../../data/labGuides';
import {
  COMPANION_CACHE_KEY,
  getLabProgress,
  getRecentLabs,
  readCompanionStorage,
  shouldAutoOpen,
  useLabCompanionStore,
} from '../labCompanionStore';

describe('SimulationStore Integrity & Gating (OMEGA MAX)', () => {
  beforeEach(() => {
    cleanup();
    clearChallengeValidators();
    if (typeof localStorage !== 'undefined') {
      localStorage.clear();
    }
    // Reset state
    useSimulationStore.setState({
      language: 'ar',
      activeSimulationId: 'landing',
      activeLessonId: 'lesson-01-cia-triad',
      completedLessons: [],
      completedChallenges: [],
      lessonProgress: {},
    });
  });

  describe('CIA Triad Simulator Physics & Validation Engine', () => {
    it('NEGATIVE: Fails verification when Encryption is disabled', () => {
      const result = validateCiaControls({
        encryptionEnabled: false,
        signingEnabled: true,
        redundancyEnabled: true,
      });
      expect(result.success).toBe(false);
      expect(result.message).toContain('ما زالت هناك ثغرات');
    });

    it('NEGATIVE: Fails verification when Digital Signatures (Integrity) are disabled', () => {
      const result = validateCiaControls({
        encryptionEnabled: true,
        signingEnabled: false,
        redundancyEnabled: true,
      });
      expect(result.success).toBe(false);
    });

    it('NEGATIVE: Fails verification when Redundancy (Availability) is disabled', () => {
      const result = validateCiaControls({
        encryptionEnabled: true,
        signingEnabled: true,
        redundancyEnabled: false,
      });
      expect(result.success).toBe(false);
    });

    it('NEGATIVE: Risk spikes and verification fails under DoS attack without redundancy', () => {
      const health = calculateCiaHealth({
        encryptionEnabled: true,
        signingEnabled: true,
        redundancyEnabled: false,
        dosAttack: true,
      });
      expect(health.availabilityScore).toBe(10);
      expect(health.overallRisk).toBeGreaterThanOrEqual(20);

      const result = validateCiaControls({
        encryptionEnabled: true,
        signingEnabled: true,
        redundancyEnabled: false,
        dosAttack: true,
      });
      expect(result.success).toBe(false);
    });

    it('POSITIVE: Passes verification when all 3 controls are active and risk is minimized', () => {
      const health = calculateCiaHealth({
        encryptionEnabled: true,
        signingEnabled: true,
        redundancyEnabled: true,
      });
      expect(health.confidentialityScore).toBe(100);
      expect(health.integrityScore).toBe(100);
      expect(health.availabilityScore).toBe(100);
      expect(health.overallRisk).toBe(0);

      const result = validateCiaControls(
        {
          encryptionEnabled: true,
          signingEnabled: true,
          redundancyEnabled: true,
        },
        'ar'
      );
      expect(result.success).toBe(true);
      expect(result.message).toContain('ممتاز! تم تحصين ثالوث CIA');
    });
  });

  describe('Challenge Completion Integrity', () => {
    it('NEGATIVE: Rejects empty, whitespace, null, or non-string challenge IDs', () => {
      const store = useSimulationStore.getState();
      useSimulationStore.setState({ activeSimulationId: 'cia_triad' });

      const invalidId = (value: unknown) => value as string;

      store.completeChallenge('', { success: true });
      store.completeChallenge('    ', { success: true });
      store.completeChallenge(invalidId(null), { success: true });
      store.completeChallenge(invalidId(undefined), { success: true });
      store.completeChallenge(invalidId(12345), { success: true });

      expect(useSimulationStore.getState().completedChallenges).toHaveLength(0);
    });

    it('NEGATIVE: Rejects arbitrary/unknown challenge IDs not registered in the project', () => {
      const store = useSimulationStore.getState();
      useSimulationStore.setState({ activeSimulationId: 'cia_triad' });

      store.completeChallenge('hacker-exploit-999', { success: true });
      store.completeChallenge('random-fake-id', { success: true });

      expect(useSimulationStore.getState().completedChallenges).not.toContain('hacker-exploit-999');
      expect(useSimulationStore.getState().completedChallenges).not.toContain('random-fake-id');
      expect(useSimulationStore.getState().completedChallenges).toHaveLength(0);
    });

    it('NEGATIVE: Rejects completion when verificationResult is completely omitted', () => {
      const store = useSimulationStore.getState();
      useSimulationStore.setState({ activeSimulationId: 'cia_triad' });

      // Omitted verification outcome must be rejected
      // @ts-ignore
      store.completeChallenge('cia-balance-challenge');
      expect(useSimulationStore.getState().completedChallenges).not.toContain('cia-balance-challenge');
      expect(useSimulationStore.getState().completedChallenges).toHaveLength(0);
    });

    it('NEGATIVE: Rejects completion when verificationResult is null, undefined, or empty object', () => {
      const store = useSimulationStore.getState();
      useSimulationStore.setState({ activeSimulationId: 'cia_triad' });

      // @ts-ignore
      store.completeChallenge('cia-balance-challenge', null);
      // @ts-ignore
      store.completeChallenge('cia-balance-challenge', undefined);
      // @ts-ignore
      store.completeChallenge('cia-balance-challenge', {});

      expect(useSimulationStore.getState().completedChallenges).toHaveLength(0);
    });

    it('NEGATIVE: Rejects completion when verificationResult.success is not strictly boolean true', () => {
      const store = useSimulationStore.getState();
      useSimulationStore.setState({ activeSimulationId: 'cia_triad' });

      // Truthy strings, numbers, or non-boolean primitives must not bypass validation
      // @ts-ignore
      store.completeChallenge('cia-balance-challenge', { success: 'true' });
      // @ts-ignore
      store.completeChallenge('cia-balance-challenge', { success: 1 });
      // @ts-ignore
      store.completeChallenge('cia-balance-challenge', { success: 'yes' });

      expect(useSimulationStore.getState().completedChallenges).toHaveLength(0);
    });

    it('NEGATIVE: Rejects completion if verificationResult indicates failure', () => {
      const store = useSimulationStore.getState();
      useSimulationStore.setState({ activeSimulationId: 'cia_triad' });

      store.completeChallenge('cia-balance-challenge', { success: false });
      expect(useSimulationStore.getState().completedChallenges).not.toContain('cia-balance-challenge');
    });

    it('NEGATIVE: Rejects completion of a valid challenge if simulation context is WRONG', () => {
      const store = useSimulationStore.getState();
      // 'cia-balance-challenge' requires 'cia_triad' simulation
      useSimulationStore.setState({ activeSimulationId: 'firewall' });

      store.completeChallenge('cia-balance-challenge', { success: true });
      expect(useSimulationStore.getState().completedChallenges).not.toContain('cia-balance-challenge');
    });

    it('ANTI-FABRICATION: Rejects fabricated { success: true } when registered live validator fails', () => {
      const store = useSimulationStore.getState();
      useSimulationStore.setState({ activeSimulationId: 'cia_triad' });

      // Register a live simulation validator that reports unmet controls
      let controlsSatisfied = false;
      store.registerChallengeValidator('cia-balance-challenge', () => ({
        success: controlsSatisfied,
        message: controlsSatisfied ? 'Controls verified' : 'Incomplete controls',
      }));

      // Caller attempts to fabricate success without fulfilling simulation controls
      store.completeChallenge('cia-balance-challenge', { success: true });
      expect(useSimulationStore.getState().completedChallenges).not.toContain('cia-balance-challenge');

      // Now satisfy the simulation controls in live state
      controlsSatisfied = true;
      store.completeChallenge('cia-balance-challenge', { success: true });
      expect(useSimulationStore.getState().completedChallenges).toContain('cia-balance-challenge');
    });

    it('MASTER AUDIT: Rejects master challenge completion if no active validator is registered', () => {
      const store = useSimulationStore.getState();
      useSimulationStore.setState({ activeSimulationId: 'soc' });

      // No registered validator -> must be rejected
      store.completeChallenge('soc_master', { success: true, score: 100 });
      expect(useSimulationStore.getState().completedChallenges).not.toContain('soc_master');
    });

    it('MASTER AUDIT: Rejects invalid, non-finite, missing, or < 100 scores for master challenges', () => {
      const store = useSimulationStore.getState();
      useSimulationStore.setState({ activeSimulationId: 'soc' });

      // Register live validator that returns invalid scores
      let testScore: any = 80;
      store.registerChallengeValidator('soc_master', () => ({
        success: true,
        score: testScore,
      }));

      // 1. Below 100 (80)
      store.completeChallenge('soc_master', { success: true, score: 100 });
      expect(useSimulationStore.getState().completedChallenges).not.toContain('soc_master');

      // 2. 99.9 (Below 100)
      testScore = 99.9;
      store.completeChallenge('soc_master', { success: true, score: 100 });
      expect(useSimulationStore.getState().completedChallenges).not.toContain('soc_master');

      // 3. Missing / Undefined score
      testScore = undefined;
      store.completeChallenge('soc_master', { success: true, score: 100 });
      expect(useSimulationStore.getState().completedChallenges).not.toContain('soc_master');

      // 4. NaN score
      testScore = NaN;
      store.completeChallenge('soc_master', { success: true, score: 100 });
      expect(useSimulationStore.getState().completedChallenges).not.toContain('soc_master');

      // 5. Infinity score
      testScore = Infinity;
      store.completeChallenge('soc_master', { success: true, score: 100 });
      expect(useSimulationStore.getState().completedChallenges).not.toContain('soc_master');

      // 6. String score ("100")
      testScore = '100';
      store.completeChallenge('soc_master', { success: true, score: 100 });
      expect(useSimulationStore.getState().completedChallenges).not.toContain('soc_master');

      // 7. Null score
      testScore = null;
      store.completeChallenge('soc_master', { success: true, score: 100 });
      expect(useSimulationStore.getState().completedChallenges).not.toContain('soc_master');
    });

    it('MASTER AUDIT: Authoritative registered validator score overrides untrusted caller-supplied score', () => {
      const store = useSimulationStore.getState();
      useSimulationStore.setState({ activeSimulationId: 'soc' });

      // Caller claims score: 100, but live validator produces score: 85 -> Must REJECT
      store.registerChallengeValidator('soc_master', () => ({
        success: true,
        score: 85,
      }));
      store.completeChallenge('soc_master', { success: true, score: 100 });
      expect(useSimulationStore.getState().completedChallenges).not.toContain('soc_master');

      // Live validator produces authoritative score: 100 -> Must ACCEPT
      store.registerChallengeValidator('soc_master', () => ({
        success: true,
        score: 100,
      }));
      store.completeChallenge('soc_master', { success: true, score: 50 }); // Caller passed 50, but live validator produced 100
      expect(useSimulationStore.getState().completedChallenges).toContain('soc_master');
    });

    it('MASTER AUDIT: Verifies all 6 master challenges with their respective registered validators and required simulation contexts', () => {
      const masterChallenges = [
        { id: 'linux-hardening', simId: 'linux' },
        { id: 'windows_hardening', simId: 'windows' },
        { id: 'soc_master', simId: 'soc' },
        { id: 'appsec_master', simId: 'appsec_api' },
        { id: 'nexora_master', simId: 'nexora_master' },
        { id: 'ad_nexora_migration_master', simId: 'active_directory' },
      ] as const;

      for (const mc of masterChallenges) {
        useSimulationStore.setState({ activeSimulationId: mc.simId, completedChallenges: [] });
        useSimulationStore.getState().registerChallengeValidator(mc.id, () => ({
          success: true,
          score: 100,
        }));

        useSimulationStore.getState().completeChallenge(mc.id, { success: true, score: 100 });
        expect(useSimulationStore.getState().completedChallenges).toContain(mc.id);
      }
    });

    it('POSITIVE: Accepts completion of valid challenge when simulation context and registered verification are correct', () => {
      const store = useSimulationStore.getState();
      useSimulationStore.setState({ activeSimulationId: 'cia_triad' });
      store.registerChallengeValidator('cia-balance-challenge', () => ({ success: true }));

      store.completeChallenge('cia-balance-challenge', { success: true });
      expect(useSimulationStore.getState().completedChallenges).toContain('cia-balance-challenge');
    });
  });

  describe('Curriculum Sequence Integrity', () => {
    it('NEGATIVE: Rejects completing Lesson 2 if Lesson 1 is not completed', () => {
      const store = useSimulationStore.getState();
      store.completeLesson('lesson-02-system-internals');
      expect(useSimulationStore.getState().completedLessons).not.toContain('lesson-02-system-internals');
    });

    it('NEGATIVE: Rejects completing Lesson 1 if quiz or task is not passed', () => {
      const store = useSimulationStore.getState();
      // Only quiz passed, task unpassed
      store.updateLessonProgressState('lesson-01-cia-triad', { isQuizPassed: true, isTaskPassed: false });
      store.completeLesson('lesson-01-cia-triad');
      expect(useSimulationStore.getState().completedLessons).not.toContain('lesson-01-cia-triad');

      // Only task passed, quiz unpassed
      store.updateLessonProgressState('lesson-01-cia-triad', { isQuizPassed: false, isTaskPassed: true });
      store.completeLesson('lesson-01-cia-triad');
      expect(useSimulationStore.getState().completedLessons).not.toContain('lesson-01-cia-triad');
    });

    it('POSITIVE: Accepts completing Lesson 1 then Lesson 2 in legitimate sequential order', () => {
      const store = useSimulationStore.getState();

      // Complete Lesson 1
      store.updateLessonProgressState('lesson-01-cia-triad', { isQuizPassed: true, isTaskPassed: true });
      store.completeLesson('lesson-01-cia-triad');
      expect(useSimulationStore.getState().completedLessons).toContain('lesson-01-cia-triad');

      // Now Lesson 2 should complete successfully
      store.updateLessonProgressState('lesson-02-system-internals', { isQuizPassed: true, isTaskPassed: true });
      store.completeLesson('lesson-02-system-internals');
      expect(useSimulationStore.getState().completedLessons).toContain('lesson-02-system-internals');
    });

    it('NEGATIVE: Rejects jumping to Stage 1 of Lesson 2 if Lesson 1 is not completed', () => {
      const store = useSimulationStore.getState();

      // Lesson 1 is NOT completed
      store.setLessonStage('lesson-02-system-internals', 1);

      const progress = useSimulationStore.getState().lessonProgress['lesson-02-system-internals'];
      // Should remain at 0
      expect(progress?.currentStage ?? 0).toBe(0);
    });

    it('POSITIVE: Allows reviewing Stage 0 of Lesson 2 even before Lesson 1 completion', () => {
      const store = useSimulationStore.getState();
      store.setLessonStage('lesson-02-system-internals', 0);
      const progress = useSimulationStore.getState().lessonProgress['lesson-02-system-internals'];
      expect(progress?.currentStage).toBe(0);
    });

    it('POSITIVE: Allows reviewing previously unlocked stages in a completed or ongoing lesson', () => {
      const store = useSimulationStore.getState();
      // Step to stage 1 then stage 2
      store.setLessonStage('lesson-01-cia-triad', 1);
      store.setLessonStage('lesson-01-cia-triad', 2);
      expect(useSimulationStore.getState().lessonProgress['lesson-01-cia-triad']?.currentStage).toBe(2);

      // Review stage 0
      store.setLessonStage('lesson-01-cia-triad', 0);
      expect(useSimulationStore.getState().lessonProgress['lesson-01-cia-triad']?.currentStage).toBe(0);
      // Furthest remains 2
      expect(useSimulationStore.getState().lessonProgress['lesson-01-cia-triad']?.furthestUnlockedStage).toBe(2);
    });
  });

  describe('Storage Restoration Sanitization & Tamper Resistance', () => {
    it('NEGATIVE: Sanitizes jumped lesson sequence from localStorage during reloadFromStorage', () => {
      // Manually tamper with localStorage: skip lesson 2
      localStorage.setItem(
        'omega_completed_lessons',
        JSON.stringify(['lesson-01-cia-triad', 'lesson-03-subnet-routing'])
      );

      const store = useSimulationStore.getState();
      store.reloadFromStorage();

      // Should only contain lesson-01
      expect(useSimulationStore.getState().completedLessons).not.toContain('lesson-03-subnet-routing');
    });

    it('NEGATIVE: Filters out fake/unregistered challenge IDs from localStorage', () => {
      localStorage.setItem(
        'omega_completed_challenges',
        JSON.stringify(['cia-balance-challenge', 'injected-fake-challenge', 999])
      );

      const store = useSimulationStore.getState();
      store.reloadFromStorage();

      expect(useSimulationStore.getState().completedChallenges).toEqual(['cia-balance-challenge']);
      expect(useSimulationStore.getState().completedChallenges).not.toContain('injected-fake-challenge');
    });

    it('NEGATIVE: Clamps tampered furthestUnlockedStage to 5 if lesson is not completed', () => {
      const tamperedRaw = JSON.stringify({
        'lesson-01-cia-triad': {
          currentStage: 6,
          furthestUnlockedStage: 6,
        },
      });

      const parsed = safeParseLessonProgress(tamperedRaw, []);
      // Because lesson-01 is not in completedLessons, furthestUnlockedStage cannot be 6
      expect(parsed['lesson-01-cia-triad'].furthestUnlockedStage).toBeLessThanOrEqual(5);
      expect(parsed['lesson-01-cia-triad'].currentStage).toBeLessThanOrEqual(5);
    });

    it('POSITIVE: Correctly preserves quiz answers and guided task steps across reload', () => {
      const validProgressRaw = JSON.stringify({
        'lesson-01-cia-triad': {
          currentStage: 3,
          furthestUnlockedStage: 3,
          quizAnswers: { 'q-cia-1': 'opt-avail' },
          quizSubmitted: { 'q-cia-1': true },
          checkedTaskSteps: { 'step-1': true },
          manualConfirmationChecked: true,
        },
      });

      localStorage.setItem('omega_lesson_progress', validProgressRaw);
      localStorage.setItem('omega_active_lesson_id', 'lesson-01-cia-triad');

      const store = useSimulationStore.getState();
      store.reloadFromStorage();

      const progress = useSimulationStore.getState().lessonProgress['lesson-01-cia-triad'];
      expect(progress.quizAnswers?.['q-cia-1']).toBe('opt-avail');
      expect(progress.quizSubmitted?.['q-cia-1']).toBe(true);
      expect(progress.checkedTaskSteps?.['step-1']).toBe(true);
      expect(progress.manualConfirmationChecked).toBe(true);
    });

    it('NEGATIVE: Filters out fake/unregistered lesson IDs from localStorage', () => {
      localStorage.setItem(
        'omega_completed_lessons',
        JSON.stringify(['fake-lesson-x', 'lesson-01-cia-triad', 'evil-lesson-99'])
      );

      const store = useSimulationStore.getState();
      store.reloadFromStorage();

      // Without progress record, completed lessons are pruned
      expect(useSimulationStore.getState().completedLessons).toEqual([]);
    });

    it('NEGATIVE: Resilient against severely malformed storage entries without crashing', () => {
      localStorage.setItem('omega_completed_challenges', 'not-valid-json{{{');
      localStorage.setItem('omega_completed_lessons', '{"bad": true}');
      localStorage.setItem('omega_lesson_progress', '[1, 2, 3]');
      localStorage.setItem('omega_language', 'invalid_lang');

      const store = useSimulationStore.getState();
      expect(() => store.reloadFromStorage()).not.toThrow();

      expect(useSimulationStore.getState().completedChallenges).toEqual([]);
      expect(useSimulationStore.getState().completedLessons).toEqual([]);
      expect(useSimulationStore.getState().lessonProgress).toEqual({});
      expect(useSimulationStore.getState().language).toBe('ar');
    });

    it('NEGATIVE: Rejects completing a lesson when quiz or task completion state is missing or false', () => {
      const store = useSimulationStore.getState();

      // 1. Neither quiz nor task fulfilled
      store.completeLesson('lesson-01-cia-triad');
      expect(useSimulationStore.getState().completedLessons).not.toContain('lesson-01-cia-triad');

      // 2. Quiz passed but task missing
      store.updateLessonProgressState('lesson-01-cia-triad', { isQuizPassed: true, isTaskPassed: false });
      store.completeLesson('lesson-01-cia-triad');
      expect(useSimulationStore.getState().completedLessons).not.toContain('lesson-01-cia-triad');

      // 3. Task passed but quiz missing
      store.updateLessonProgressState('lesson-01-cia-triad', { isQuizPassed: false, isTaskPassed: true });
      store.completeLesson('lesson-01-cia-triad');
      expect(useSimulationStore.getState().completedLessons).not.toContain('lesson-01-cia-triad');

      // 4. Both passed -> completion succeeds
      store.updateLessonProgressState('lesson-01-cia-triad', { isQuizPassed: true, isTaskPassed: true });
      store.completeLesson('lesson-01-cia-triad');
      expect(useSimulationStore.getState().completedLessons).toContain('lesson-01-cia-triad');
    });

    it('NEGATIVE: safeParseLessonProgress sanitizes malformed nested types and clamps stages', () => {
      const malformedRaw = JSON.stringify({
        'lesson-01-cia-triad': {
          currentStage: 'invalid-stage-type',
          furthestUnlockedStage: -99,
          quizAnswers: ['not-an-object'],
          quizSubmitted: 'invalid-boolean-map',
          checkedTaskSteps: 12345,
          manualConfirmationChecked: 'not-a-bool',
          isQuizPassed: 'true', // string instead of boolean
          isTaskPassed: 1,      // number instead of boolean
        },
      });

      const parsed = safeParseLessonProgress(malformedRaw, []);
      const item = parsed['lesson-01-cia-triad'];
      expect(item).toBeDefined();
      expect(item.currentStage).toBe(0);
      expect(item.furthestUnlockedStage).toBe(0);
      expect(item.quizAnswers).toBeUndefined();
      expect(item.quizSubmitted).toBeUndefined();
      expect(item.checkedTaskSteps).toBeUndefined();
      expect(item.manualConfirmationChecked).toBeUndefined();
      expect(item.isQuizPassed).toBeUndefined();
      expect(item.isTaskPassed).toBeUndefined();
    });

    it('NEGATIVE: safeParseLessonProgress returns empty progress and does NOT synthesize pass flags when progress storage is null or corrupt', () => {
      // When storage has completed lesson but null or corrupt lesson progress
      const parsedNull = safeParseLessonProgress(null, ['lesson-01-cia-triad']);
      expect(parsedNull['lesson-01-cia-triad']).toBeUndefined();
      expect(Object.keys(parsedNull)).toHaveLength(0);

      const parsedCorrupt = safeParseLessonProgress('{{{invalid-json', ['lesson-01-cia-triad']);
      expect(parsedCorrupt['lesson-01-cia-triad']).toBeUndefined();
      expect(Object.keys(parsedCorrupt)).toHaveLength(0);
    });

    it('DEFECT 1 HARDENING: Rejects forged completedLessons when lesson progress is absent or corrupt', () => {
      // Tampered localStorage: lesson-01 added to completed_lessons, but lesson_progress is absent/corrupt
      localStorage.setItem('omega_completed_lessons', JSON.stringify(['lesson-01-cia-triad']));
      localStorage.removeItem('omega_lesson_progress');

      const store = useSimulationStore.getState();
      store.reloadFromStorage();

      // Forged completion without verified progress entry must be pruned from completedLessons
      expect(useSimulationStore.getState().completedLessons).not.toContain('lesson-01-cia-triad');
      expect(useSimulationStore.getState().completedLessons).toHaveLength(0);
    });

    it('DEFECT 1 HARDENING: Rejects forged completedLessons when lesson progress explicitly records unpassed quiz or task', () => {
      // Tampered localStorage: lesson-01 added to completed_lessons, but progress shows quiz not passed
      const tamperedProgress = JSON.stringify({
        'lesson-01-cia-triad': {
          currentStage: 3,
          furthestUnlockedStage: 3,
          isQuizPassed: false,
          isTaskPassed: true,
        },
      });

      localStorage.setItem('omega_completed_lessons', JSON.stringify(['lesson-01-cia-triad']));
      localStorage.setItem('omega_lesson_progress', tamperedProgress);

      const store = useSimulationStore.getState();
      store.reloadFromStorage();

      // Forged completion must be pruned from completedLessons
      expect(useSimulationStore.getState().completedLessons).not.toContain('lesson-01-cia-triad');
      expect(useSimulationStore.getState().completedLessons).toHaveLength(0);

      // Lesson progress must reflect actual recorded progress without fabricated stage 6
      const prog = useSimulationStore.getState().lessonProgress['lesson-01-cia-triad'];
      expect(prog.currentStage).toBe(3);
      expect(prog.isQuizPassed).toBe(false);
      expect(prog.isTaskPassed).toBe(true);
    });

    it('DEFECT 2 HARDENING: Technical challenges strictly require active validator and REJECT caller verificationMode overrides', () => {
      const store = useSimulationStore.getState();
      useSimulationStore.setState({ activeSimulationId: 'cia_triad', completedChallenges: [] });

      // 1. Bare { success: true } without registered validator -> REJECT
      store.completeChallenge('cia-balance-challenge', { success: true });
      expect(useSimulationStore.getState().completedChallenges).not.toContain('cia-balance-challenge');

      // 2. Caller attempt to bypass technical validator by passing verificationMode: 'guided' -> REJECT
      store.completeChallenge('cia-balance-challenge', { success: true, verificationMode: 'guided' });
      expect(useSimulationStore.getState().completedChallenges).not.toContain('cia-balance-challenge');

      // 3. Caller attempt to bypass technical validator by passing verificationMode: 'instructional' -> REJECT
      store.completeChallenge('cia-balance-challenge', { success: true, verificationMode: 'instructional' });
      expect(useSimulationStore.getState().completedChallenges).not.toContain('cia-balance-challenge');

      // 4. Valid completion with active registered validator -> ACCEPT
      store.registerChallengeValidator('cia-balance-challenge', () => ({ success: true }));
      store.completeChallenge('cia-balance-challenge', { success: true });
      expect(useSimulationStore.getState().completedChallenges).toContain('cia-balance-challenge');
    });

    it('INSTRUCTIONAL INTEGRITY: Rejects completion without activity evidence, blocks manipulation, sanitizes storage, accepts legitimate evidence-backed progression', () => {
      const store = useSimulationStore.getState();
      useSimulationStore.setState({
        activeSimulationId: 'landing',
        onboardingProgress: { firewallInspected: false, policyAltered: false },
        onboardingStep: 0,
        completedChallenges: [],
        selectedEntity: null,
        landingFirewallMode: 'strict',
      });

      // 1. NEGATIVE: Calling completeChallenge with { success: true } before activities -> REJECT
      store.completeChallenge('orientation-guided-challenge', { success: true });
      expect(useSimulationStore.getState().completedChallenges).not.toContain('orientation-guided-challenge');

      // 2. NEGATIVE: Attempting to record 'inspect_firewall' without actually selecting the firewall node -> REJECT
      store.recordOnboardingAction('inspect_firewall');
      expect(useSimulationStore.getState().onboardingProgress.firewallInspected).toBe(false);

      // 3. NEGATIVE: Attempting to record 'alter_policy' before 'inspect_firewall' is verified -> REJECT
      store.setLandingFirewallMode('block_all');
      store.recordOnboardingAction('alter_policy');
      expect(useSimulationStore.getState().onboardingProgress.policyAltered).toBe(false);

      // 4. NEGATIVE: Attempting to record 'alter_policy' while policy is still in default 'strict' mode -> REJECT
      store.selectEntity('node', 'fw-01', {});
      store.recordOnboardingAction('inspect_firewall');
      expect(useSimulationStore.getState().onboardingProgress.firewallInspected).toBe(true);

      store.setLandingFirewallMode('strict'); // Reset to default
      store.recordOnboardingAction('alter_policy');
      expect(useSimulationStore.getState().onboardingProgress.policyAltered).toBe(false);

      // 5. STORAGE TAMPERING SANITIZATION: Injected challenge in localStorage without activity evidence -> SANITIZED OUT
      localStorage.setItem('omega_completed_challenges', JSON.stringify(['orientation-guided-challenge']));
      localStorage.removeItem('omega_onboarding_progress');
      store.reloadFromStorage();
      expect(useSimulationStore.getState().completedChallenges).not.toContain('orientation-guided-challenge');

      // 6. POSITIVE: Legitimate evidence-backed progression (Select -> Inspect -> Alter -> Record -> Complete)
      store.selectEntity('node', 'fw-01', {});
      store.recordOnboardingAction('inspect_firewall');
      expect(useSimulationStore.getState().onboardingProgress.firewallInspected).toBe(true);
      expect(useSimulationStore.getState().onboardingStep).toBe(2);

      store.setLandingFirewallMode('block_all');
      store.recordOnboardingAction('alter_policy');
      expect(useSimulationStore.getState().onboardingProgress.policyAltered).toBe(true);
      expect(useSimulationStore.getState().onboardingStep).toBe(3);

      store.completeChallenge('orientation-guided-challenge', { success: true });
      expect(useSimulationStore.getState().completedChallenges).toContain('orientation-guided-challenge');

      // 7. POSITIVE STORAGE VERIFICATION: Reloading from storage with valid evidence keeps challenge completed
      store.reloadFromStorage();
      expect(useSimulationStore.getState().completedChallenges).toContain('orientation-guided-challenge');
    });

    it('DEFECT 3 HARDENING: Master challenge score boundary checks (99.9 vs 100 vs 100.1)', () => {
      const store = useSimulationStore.getState();
      useSimulationStore.setState({ activeSimulationId: 'linux', completedChallenges: [] });

      // Boundary 1: 99.9 -> REJECT
      store.registerChallengeValidator('linux-hardening', () => ({
        success: true,
        score: 99.9,
      }));
      store.completeChallenge('linux-hardening', { success: true, score: 100 });
      expect(useSimulationStore.getState().completedChallenges).not.toContain('linux-hardening');

      // Boundary 2: 100 -> ACCEPT
      store.registerChallengeValidator('linux-hardening', () => ({
        success: true,
        score: 100,
      }));
      store.completeChallenge('linux-hardening', { success: true, score: 100 });
      expect(useSimulationStore.getState().completedChallenges).toContain('linux-hardening');

      // Boundary 3: 100.1 -> ACCEPT (score >= 100)
      useSimulationStore.setState({ completedChallenges: [] });
      store.registerChallengeValidator('linux-hardening', () => ({
        success: true,
        score: 100.1,
      }));
      store.completeChallenge('linux-hardening', { success: true, score: 100 });
      expect(useSimulationStore.getState().completedChallenges).toContain('linux-hardening');
    });

    it('resolves deep links only for registered simulations and falls back to landing', () => {
      expect(simulationIdFromHash('#/linux')).toBe('linux');
      expect(simulationIdFromHash('#active_directory')).toBe('active_directory');
      expect(simulationIdFromHash('')).toBe('landing');
      expect(simulationIdFromHash('#')).toBe('landing');

      // Filesystem-looking and unknown hashes must never leave the app on a dead view.
      expect(simulationIdFromHash('#/bin')).toBe('landing');
      expect(simulationIdFromHash('#/etc/shadow')).toBe('landing');
      expect(simulationIdFromHash('#not-a-simulation')).toBe('landing');

      expect(isSimulationId('linux')).toBe(true);
      expect(isSimulationId('bin')).toBe(false);
      expect(isSimulationId('__proto__')).toBe(false);
      expect(isSimulationId('toString')).toBe(false);
    });
  });
});

describe('Lab Companion: guide coverage, progress separation and first visit', () => {
  const LAB_IDS = (Object.values(simulationRegistry) as Array<{ id: string; category?: string }>)
    .filter((item) => item.category === 'lab')
    .map((item) => item.id);

  beforeEach(() => {
    localStorage.clear();
    useLabCompanionStore.setState({
      visited: {},
      completedSteps: {},
      dismissedAutoOpen: {},
      isOpen: false,
      visitedLabId: null,
    });
  });

  it('has a distinct bilingual guide with at least three steps for all 49 labs', () => {
    expect(LAB_IDS).toHaveLength(49);

    for (const labId of LAB_IDS) {
      const guide = getLabGuide(labId);
      expect(guide, `missing guide for ${labId}`).toBeDefined();
      if (!guide) continue;

      expect(guide.steps.length, labId).toBeGreaterThanOrEqual(3);
      expect(guide.goalAr.trim(), labId).not.toBe('');
      expect(guide.goalEn.trim(), labId).not.toBe('');
      expect(guide.goalAr, labId).not.toBe(guide.goalEn);
      expect(guide.watchAr.length, labId).toBe(guide.watchEn.length);
      expect(guide.tipAr.trim(), labId).not.toBe(guide.tipEn.trim());

      const stepIds = guide.steps.map((step) => step.id);
      expect(new Set(stepIds).size, labId).toBe(stepIds.length);
      for (const step of guide.steps) {
        expect(step.titleAr.trim(), `${labId} step titleAr`).not.toBe('');
        expect(step.titleEn.trim(), `${labId} step titleEn`).not.toBe('');
        expect(step.detailAr.trim(), `${labId} step detailAr`).not.toBe('');
        expect(step.detailEn.trim(), `${labId} step detailEn`).not.toBe('');
        expect(step.titleAr, `${labId} step title`).not.toBe(step.titleEn);
      }
    }
  });

  it('keeps visited status separate from completed steps and persists both', () => {
    const store = useLabCompanionStore.getState();
    const guide = getLabGuide('tcp');
    expect(guide).toBeDefined();

    expect(store.markVisited('tcp', 1_000)).toBe(true);
    expect(useLabCompanionStore.getState().completedSteps.tcp).toBeUndefined();

    useLabCompanionStore.getState().toggleStep('tcp', guide!.steps[0].id);
    const afterStep = useLabCompanionStore.getState();
    expect(afterStep.completedSteps.tcp).toEqual([guide!.steps[0].id]);
    expect(getLabProgress(afterStep.completedSteps, 'tcp', guide!.steps.length)).toEqual({
      completed: 1,
      total: guide!.steps.length,
      ratio: 1 / guide!.steps.length,
    });

    // Visiting again updates recency but never invents or clears progress.
    expect(useLabCompanionStore.getState().markVisited('tcp', 5_000)).toBe(false);
    const revisited = useLabCompanionStore.getState();
    expect(revisited.visited.tcp.firstVisitedAt).toBe(1_000);
    expect(revisited.visited.tcp.lastVisitedAt).toBe(5_000);
    expect(revisited.completedSteps.tcp).toEqual([guide!.steps[0].id]);

    const raw = JSON.parse(localStorage.getItem(COMPANION_CACHE_KEY) ?? '{}');
    expect(raw.completedSteps.tcp).toEqual([guide!.steps[0].id]);
    expect(readCompanionStorage().visited.tcp.lastVisitedAt).toBe(5_000);
  });

  it('allows the first-visit auto-open exactly once and honours explicit dismissal', () => {
    expect(shouldAutoOpen('tcp', {}, {})).toBe(true);

    useLabCompanionStore.getState().markVisited('tcp', 1_000);
    const { visited } = useLabCompanionStore.getState();
    expect(shouldAutoOpen('tcp', visited, {})).toBe(false);

    // A lab never visited but explicitly dismissed stays closed.
    expect(shouldAutoOpen('dns', {}, { dns: true })).toBe(false);
  });

  it('lists recently visited labs newest first for the resume card', () => {
    const store = useLabCompanionStore.getState();
    store.markVisited('tcp', 100);
    store.markVisited('dns', 300);
    store.markVisited('linux', 200);

    const recent = getRecentLabs(useLabCompanionStore.getState().visited, 2);
    expect(recent.map((item) => item.labId)).toEqual(['dns', 'linux']);
    expect(getRecentLabs({}, 4)).toEqual([]);
  });

  it('resetLab clears only that lab’s completed steps', () => {
    const store = useLabCompanionStore.getState();
    store.toggleStep('tcp', 'tcp-1');
    store.toggleStep('dns', 'dns-1');

    useLabCompanionStore.getState().resetLab('tcp');
    const state = useLabCompanionStore.getState();
    expect(state.completedSteps.tcp).toBeUndefined();
    expect(state.completedSteps.dns).toEqual(['dns-1']);
  });
});
