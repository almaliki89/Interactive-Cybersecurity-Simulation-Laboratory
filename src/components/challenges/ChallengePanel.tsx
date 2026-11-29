import React, { useState } from 'react';
import { Challenge } from '../../types/simulation';
import {
  useSimulationStore,
  registerChallengeValidator,
  unregisterChallengeValidator,
} from '../../stores/simulationStore';
import { translations } from '../../i18n/translations';
import {
  CheckCircle2,
  Circle,
  HelpCircle,
  Trophy,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ChallengePanelProps {
  challenge: Challenge;
  onValidate?: () => { success: boolean; message: string };
}

export const ChallengePanel: React.FC<ChallengePanelProps> = ({
  challenge,
  onValidate,
}) => {
  const language = useSimulationStore((s) => s.language);
  const t = translations[language];

  const completedChallenges = useSimulationStore((s) => s.completedChallenges);
  const completeChallenge = useSimulationStore((s) => s.completeChallenge);
  const addLog = useSimulationStore((s) => s.addLog);

  const [showHintIndex, setShowHintIndex] = useState<number>(-1);
  const [validationResult, setValidationResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const isMastered = completedChallenges.includes(challenge.id);

  React.useEffect(() => {
    if (onValidate) {
      registerChallengeValidator(challenge.id, onValidate);
      return () => {
        unregisterChallengeValidator(challenge.id);
      };
    }
  }, [challenge.id, onValidate]);

  const handleRunValidation = () => {
    if (onValidate) {
      const res = onValidate();
      setValidationResult(res);
      if (res.success) {
        completeChallenge(challenge.id, res);
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
        });
        addLog({
          level: 'INFO',
          source: 'CHALLENGE_ENGINE',
          message: `Challenge '${challenge.title}' verified and mastered!`,
          category: 'SECURITY',
        });
      }
    }
  };

  return (
    <div className="w-80 lg:w-88 h-full border-e border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-surface)] flex flex-col text-[var(--zorg-text-secondary)] select-none overflow-hidden z-20">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] shrink-0">
        <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--zorg-text-muted)] mb-1">
          <span>{challenge.category}</span>
          <span aria-hidden="true">·</span>
          <span
            className={`font-semibold ${
              challenge.difficulty === 'Beginner'
                ? 'text-emerald-600 dark:text-emerald-400'
                : challenge.difficulty === 'Intermediate'
                ? 'text-[var(--zorg-accent-cyan)]'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {challenge.difficulty}
          </span>
        </div>
        <h2 className="text-sm font-bold text-[var(--zorg-text-primary)] flex items-center gap-1.5">
          {isMastered && <Trophy className="w-4 h-4 text-amber-500 shrink-0" />}
          <span>{challenge.title}</span>
        </h2>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Mission Statement */}
        <div className="p-3 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)]">
          <span className="text-[11px] font-mono font-semibold text-[var(--zorg-accent-cyan)] block mb-1">
            {t.challenges.missionObjective}
          </span>
          <p className="text-xs text-[var(--zorg-text-primary)] leading-relaxed font-medium">
            {challenge.mission}
          </p>
        </div>

        {/* Concept Context / Explanation */}
        <div className="text-xs text-[var(--zorg-text-secondary)] leading-relaxed">
          {challenge.initialExplanation}
        </div>

        {/* Criteria / Objectives Checklist */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-[var(--zorg-text-primary)] block">
            {t.challenges.requirements}
          </span>
          <div className="space-y-1.5">
            {challenge.objectives.map((obj) => (
              <div
                key={obj.id}
                className={`p-2.5 rounded-lg border text-xs flex items-start gap-2.5 transition-colors ${
                  obj.isCompleted || isMastered
                    ? 'bg-emerald-500/10 border-emerald-500/35 text-[var(--zorg-text-primary)]'
                    : 'bg-[var(--zorg-bg-elevated)] border-[var(--zorg-border-subtle)] text-[var(--zorg-text-secondary)]'
                }`}
              >
                {obj.isCompleted || isMastered ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-[var(--zorg-text-muted)] shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="font-semibold block text-[var(--zorg-text-primary)]">{obj.title}</span>
                  <span className="text-[11px] text-[var(--zorg-text-muted)] leading-normal block mt-0.5">
                    {obj.description}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Validation Result Banner */}
        {validationResult && (
          <div
            data-testid="challenge-result-banner"
            className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
              validationResult.success
                ? 'bg-emerald-500/12 border-emerald-500/40 text-emerald-700 dark:text-emerald-200'
                : 'bg-rose-500/12 border-rose-500/40 text-rose-700 dark:text-rose-200'
            }`}
          >
            {validationResult.success ? (
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            )}
            <div>
              <span className="font-bold block">
                {validationResult.success ? t.challenges.passed : t.challenges.failed}
              </span>
              <p className="mt-0.5 leading-relaxed">{validationResult.message}</p>
            </div>
          </div>
        )}

        {/* Hints accordion */}
        {challenge.hints && challenge.hints.length > 0 && (
          <div className="pt-2 border-t border-[var(--zorg-border-subtle)]">
            <button
              type="button"
              onClick={() =>
                setShowHintIndex((prev) => (prev >= challenge.hints.length - 1 ? -1 : prev + 1))
              }
              className="text-xs text-[var(--zorg-text-muted)] hover:text-[var(--zorg-accent-cyan)] flex items-center gap-1.5 font-medium transition-colors cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[var(--zorg-accent-cyan)]" />
              <span>
                {showHintIndex >= 0
                  ? `${t.challenges.hint} ${showHintIndex + 1}/${challenge.hints.length}`
                  : t.challenges.needHint}
              </span>
            </button>

            {showHintIndex >= 0 && (
              <div className="mt-2 p-2.5 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] text-xs text-amber-700 dark:text-amber-300 leading-relaxed font-mono">
                {challenge.hints[showHintIndex]}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer / Validate Action */}
      <div className="p-3 border-t border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] shrink-0">
        <button
          type="button"
          onClick={handleRunValidation}
          data-testid="challenge-validate-btn"
          className={`w-full py-2.5 px-3 rounded-lg font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer ${
            isMastered
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
              : 'bg-cyan-600 hover:bg-cyan-500 text-white'
          }`}
        >
          {isMastered ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>{t.challenges.retestBtn}</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              <span>{t.challenges.validateBtn}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
