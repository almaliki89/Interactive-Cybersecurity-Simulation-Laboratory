import type { LabGuide } from './labGuideSchema';
import { CORE_GUIDES } from './labGuidesCore';
import { INFRA_GUIDES } from './labGuidesInfra';
import { PLATFORM_GUIDES } from './labGuidesPlatforms';

export type { LabGuide, LabGuideStep } from './labGuideSchema';

export const labGuides: LabGuide[] = [
  ...CORE_GUIDES,
  ...INFRA_GUIDES,
  ...PLATFORM_GUIDES,
];

const BY_LAB = new Map<string, LabGuide>(labGuides.map((item) => [item.labId, item]));

export const getLabGuide = (labId?: string | null): LabGuide | undefined =>
  labId ? BY_LAB.get(labId) : undefined;

export const hasLabGuide = (labId?: string | null): boolean => !!getLabGuide(labId);
