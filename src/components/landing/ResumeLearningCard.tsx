import React from 'react';
import { ArrowLeft, ArrowRight, History, Play } from 'lucide-react';
import { useSimulationStore } from '../../stores/simulationStore';
import type { SimulationId } from '../../stores/simulationStore';
import { simulationRegistry } from '../../simulations/registry';
import { getLabGuide } from '../../data/labGuides';
import { getLabProgress, getRecentLabs, useLabCompanionStore } from '../../stores/labCompanionStore';

export const ResumeLearningCard: React.FC = () => {
  const language = useSimulationStore((state) => state.language);
  const setActiveSimulation = useSimulationStore((state) => state.setActiveSimulation);
  const isAr = language === 'ar';
  const Arrow = isAr ? ArrowLeft : ArrowRight;

  const visited = useLabCompanionStore((state) => state.visited);
  const completedSteps = useLabCompanionStore((state) => state.completedSteps);

  const recent = getRecentLabs(visited, 4)
    .map((entry) => {
      const guide = getLabGuide(entry.labId);
      const registration = simulationRegistry[entry.labId as SimulationId];
      if (!guide || !registration) return null;
      return {
        ...entry,
        guide,
        registration,
        progress: getLabProgress(completedSteps, entry.labId, guide.steps.length),
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const startedLabs = Object.keys(visited).filter((id) => getLabGuide(id)).length;

  if (recent.length === 0) {
    return (
      <div className="lab-resume-card is-empty" data-testid="resume-learning-card">
        <div className="lab-resume-empty">
          <span className="atlas-kicker">{isAr ? 'تابع التعلّم' : 'RESUME LEARNING'}</span>
          <h2>{isAr ? 'لم تفتح أي مختبر بعد.' : 'No labs opened yet.'}</h2>
          <p>
            {isAr
              ? 'كل مختبر يحفظ خطواتك تلقائياً. ابدأ بثالوث CIA، وبعدها ستعود إلى هنا لتجد آخر ما وصلت إليه.'
              : 'Every lab saves your steps automatically. Start with the CIA triad, then come back here to pick up exactly where you left off.'}
          </p>
          <button
            type="button"
            className="atlas-btn atlas-btn-primary"
            onClick={() => setActiveSimulation('cia_triad')}
            data-testid="resume-learning-start"
          >
            <Play size={15} aria-hidden="true" />
            <span>{isAr ? 'ابدأ أول مختبر' : 'Start the first lab'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="lab-resume-card" data-testid="resume-learning-card">
      <div className="lab-resume-head">
        <div>
          <span className="atlas-kicker">
            <History size={12} aria-hidden="true" />
            {isAr ? 'تابع التعلّم' : 'RESUME LEARNING'}
          </span>
          <h2>{isAr ? 'من حيث توقفت، بالضبط.' : 'Exactly where you left off.'}</h2>
          <p>
            {isAr
              ? `فتحت ${startedLabs} ${startedLabs === 1 ? 'مختبراً' : 'مختبرات'} حتى الآن. الخطوات المكتملة محفوظة على هذا الجهاز.`
              : `You have opened ${startedLabs} ${startedLabs === 1 ? 'lab' : 'labs'} so far. Completed steps are saved on this device.`}
          </p>
        </div>
        <span className="lab-resume-stamp" aria-hidden="true">
          {isAr ? 'سجل محلي' : 'LOCAL LOG'}
        </span>
      </div>

      <ul className="lab-resume-list">
        {recent.map((item, index) => {
          const title = isAr ? item.registration.nameAr : item.registration.nameEn;
          const percent = Math.round(item.progress.ratio * 100);
          const done = item.progress.completed >= item.progress.total;
          return (
            <li key={item.labId}>
              <button
                type="button"
                className="lab-resume-row"
                onClick={() => setActiveSimulation(item.labId as SimulationId)}
                aria-label={
                  isAr
                    ? `متابعة ${title}: ${item.progress.completed} من ${item.progress.total} خطوات`
                    : `Resume ${title}: ${item.progress.completed} of ${item.progress.total} steps`
                }
                data-testid={`resume-lab-${item.labId}`}
              >
                <span className="lab-resume-num">{String(index + 1).padStart(2, '0')}</span>
                <span className="lab-resume-main">
                  <span className="lab-resume-title">
                    <strong>{title}</strong>
                    <em>{item.registration.domain}</em>
                  </span>
                  <span className="lab-resume-meter" aria-hidden="true">
                    <i style={{ width: `${percent}%` }} />
                  </span>
                </span>
                <span className="lab-resume-count" dir="ltr">
                  {item.progress.completed}/{item.progress.total}
                </span>
                <span className="lab-resume-state">
                  {done
                    ? isAr
                      ? 'مكتمل'
                      : 'DONE'
                    : item.progress.completed > 0
                    ? isAr
                      ? 'قيد التقدم'
                      : 'IN PROGRESS'
                    : isAr
                    ? 'لم تبدأ'
                    : 'START'}
                </span>
                <span className="lab-resume-arrow">
                  <Arrow size={15} aria-hidden="true" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
