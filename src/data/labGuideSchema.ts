import type { SimulationId } from '../stores/simulationStore';

export interface LabGuideStep {
  id: string;
  titleAr: string;
  titleEn: string;
  detailAr: string;
  detailEn: string;
}

export interface LabGuide {
  labId: SimulationId;
  minutes: number;
  goalAr: string;
  goalEn: string;
  steps: LabGuideStep[];
  watchAr: string[];
  watchEn: string[];
  tipAr: string;
  tipEn: string;
}

export const buildSteps = (
  labId: string,
  items: Array<[string, string, string, string]>,
): LabGuideStep[] =>
  items.map(([titleAr, titleEn, detailAr, detailEn], index) => ({
    id: `${labId}-${index + 1}`,
    titleAr,
    titleEn,
    detailAr,
    detailEn,
  }));

export const buildGuide = (
  labId: SimulationId,
  minutes: number,
  goalAr: string,
  goalEn: string,
  stepItems: Array<[string, string, string, string]>,
  watchAr: string[],
  watchEn: string[],
  tipAr: string,
  tipEn: string,
): LabGuide => ({
  labId,
  minutes,
  goalAr,
  goalEn,
  steps: buildSteps(labId, stepItems),
  watchAr,
  watchEn,
  tipAr,
  tipEn,
});
