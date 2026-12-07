import { create } from 'zustand';

const COMPANION_CACHE_SLOT = 'zorg.labCompanion.v1';

export interface LabVisit {
  firstVisitedAt: number;
  lastVisitedAt: number;
}

interface PersistedCompanionState {
  visited: Record<string, LabVisit>;
  completedSteps: Record<string, string[]>;
  dismissedAutoOpen: Record<string, boolean>;
}

export interface LabCompanionState extends PersistedCompanionState {
  isOpen: boolean;
  visitedLabId: string | null;
  open: () => void;
  close: () => void;
  toggle: () => void;
  markVisited: (labId: string, now?: number) => boolean;
  toggleStep: (labId: string, stepId: string) => void;
  resetLab: (labId: string) => void;
}

const EMPTY: PersistedCompanionState = {
  visited: {},
  completedSteps: {},
  dismissedAutoOpen: {},
};

export const readCompanionStorage = (): PersistedCompanionState => {
  try {
    if (typeof localStorage === 'undefined') return { ...EMPTY };
    const raw = localStorage.getItem(COMPANION_CACHE_SLOT);
    if (!raw) return { ...EMPTY };
    const parsed = JSON.parse(raw) as Partial<PersistedCompanionState>;
    return {
      visited: parsed.visited && typeof parsed.visited === 'object' ? parsed.visited : {},
      completedSteps:
        parsed.completedSteps && typeof parsed.completedSteps === 'object'
          ? parsed.completedSteps
          : {},
      dismissedAutoOpen:
        parsed.dismissedAutoOpen && typeof parsed.dismissedAutoOpen === 'object'
          ? parsed.dismissedAutoOpen
          : {},
    };
  } catch {
    return { ...EMPTY };
  }
};

const persist = (state: LabCompanionState): void => {
  try {
    if (typeof localStorage === 'undefined') return;
    const payload: PersistedCompanionState = {
      visited: state.visited,
      completedSteps: state.completedSteps,
      dismissedAutoOpen: state.dismissedAutoOpen,
    };
    localStorage.setItem(COMPANION_CACHE_SLOT, JSON.stringify(payload));
  } catch {
    // Storage may be unavailable (private mode); the run stays in memory.
  }
};

export const useLabCompanionStore = create<LabCompanionState>((set, get) => ({
  ...readCompanionStorage(),
  isOpen: false,
  visitedLabId: null,

  open: () => set({ isOpen: true }),
  close: () => {
    set((state) => ({
      isOpen: false,
      dismissedAutoOpen: state.visitedLabId
        ? { ...state.dismissedAutoOpen, [state.visitedLabId]: true }
        : state.dismissedAutoOpen,
    }));
    persist(get());
  },
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),

  markVisited: (labId, now = Date.now()) => {
    const current = get().visited[labId];
    const isFirstVisit = !current;
    const next: LabVisit = current
      ? { firstVisitedAt: current.firstVisitedAt, lastVisitedAt: now }
      : { firstVisitedAt: now, lastVisitedAt: now };
    set((state) => ({
      visited: { ...state.visited, [labId]: next },
      visitedLabId: labId,
    }));
    persist(get());
    return isFirstVisit;
  },

  toggleStep: (labId, stepId) => {
    set((state) => {
      const existing = state.completedSteps[labId] ?? [];
      const next = existing.includes(stepId)
        ? existing.filter((id) => id !== stepId)
        : [...existing, stepId];
      return { completedSteps: { ...state.completedSteps, [labId]: next } };
    });
    persist(get());
  },

  resetLab: (labId) => {
    set((state) => {
      const { [labId]: _removedSteps, ...restSteps } = state.completedSteps;
      return { completedSteps: restSteps };
    });
    persist(get());
  },
}));

export const getLabProgress = (
  completedSteps: Record<string, string[]>,
  labId: string,
  totalSteps: number,
): { completed: number; total: number; ratio: number } => {
  const completed = (completedSteps[labId] ?? []).length;
  const total = totalSteps;
  return { completed, total, ratio: total > 0 ? completed / total : 0 };
};

export interface RecentLab {
  labId: string;
  lastVisitedAt: number;
}

export const getRecentLabs = (
  visited: Record<string, LabVisit>,
  limit = 4,
): RecentLab[] =>
  Object.entries(visited)
    .map(([labId, visit]) => ({ labId, lastVisitedAt: visit.lastVisitedAt }))
    .sort((a, b) => b.lastVisitedAt - a.lastVisitedAt)
    .slice(0, limit);

export const shouldAutoOpen = (
  labId: string,
  visited: Record<string, LabVisit>,
  dismissedAutoOpen: Record<string, boolean>,
): boolean => !visited[labId] && !dismissedAutoOpen[labId];

export const COMPANION_CACHE_KEY = COMPANION_CACHE_SLOT;
