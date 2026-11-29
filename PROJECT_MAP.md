# Project Map (ZORG Platform)

## Architectural Overview
ZORG is an enterprise-grade cybersecurity simulation and Iraqi national curriculum platform built as a React SPA with Vite, TypeScript, Tailwind CSS, and Firebase persistence.

## Directory Structure
- `/src/components/`: UI components, landing pages, cyber range, curriculum views, and simulation viewports.
- `/src/stores/`: Zustand state stores (`simulationStore.ts`, `devSecOpsStore.ts`, etc.).
- `/src/engine/`: Simulation runtime, event bus, and digital twin stores.
- `/src/simulations/`: Registered simulation worlds (60 living worlds).
- `/src/data/`: Curriculum data (`curriculumData.ts`).
- `/src/i18n/`: Bilingual localization (`translations.ts`).
- `/src/context/`: Firebase context and authentication providers.

## Key Files & State
- `src/App.tsx`: Main entry component with semantic `.zorg-canvas` root wrapper, theme syncing (`modern`, `dark`, `light`), and error boundaries.
- `src/stores/simulationStore.ts`: Central simulation state, safe theme parsing (`safeParseTheme`), telemetry, curriculum progress, challenge tracking, and sanitized local JSON backup (`exportProgressSnapshot`, `importProgressSnapshot`).
- `src/stores/__tests__/themeEngine.test.ts`: TDD unit test suite verifying theme validation, persistence, and storage rehydration.
- `src/components/navigation/EnterpriseSidebar.tsx`: Primary 3-group navigation rail using semantic `--zorg-*` tokens, auto-expanding active lab group, curriculum progress bar, Reports & Analytics route, inline JSON progress export/import controls, and mobile drawer.
- `src/components/navigation/__tests__/EnterpriseNavigation.test.tsx`: Unit tests covering sidebar auto-expansion, navigation routing, single mobile header drawer toggle, progress backup export/import feedback, `GlobalSearchModal` lesson/report dispatch, and unified `LabShellBar` tabs in `AppSecSimulation` / `LinuxSimulation` / `WindowsSimulation`.
- `src/components/reports/ReportsAnalyticsView.tsx`: Real, store-backed Progress Analytics & Readiness Transcript (`#reports`) derived strictly from verified `completedLessons`, `lessonProgress`, `completedChallenges`, `CURRICULUM_MILESTONES`, and `MACRO_DOMAINS`, with JSON export and printable transcript support.
- `src/components/reports/__tests__/ReportsAnalyticsView.test.tsx`: Unit tests verifying factual 0% baseline, verified completed counts, JSON export trigger, and direct lesson launch.
- `src/components/ui/Header.tsx`: Contextual top bar showing workspace breadcrumb / active lab identity, live telemetry, Start Here quick-start, search (`⌘K`), language, and theme controls without duplicating sidebar routes.
- `src/components/ui/LabShellBar.tsx`: Unified 44px lab toolbar shared across `Workspace`, `CloudSimulation`, `ContainerSimulation`, `AppSecSimulation`, `LinuxSimulation`, `ActiveDirectorySimulation`, `WindowsSimulation`, `CyberRange`, `SocWorkstation`, and `ForensicsCaseWorkspace`, including automatic horizontal overflow scroll controls for multi-tab labs.
- `src/components/landing/InteractiveEnterpriseHero.tsx`: Calm, single-elevation Command Deck with 4-question Student Mission Hub, live interactive Digital Mesh, and 10 Macro-Domains directory.
- `src/components/universe/GlobalKnowledgeGraph.tsx`: Interactive node-and-edge cybersecurity dependency graph using semantic `--zorg-*` tokens, theme-aware SVG strokes, keyboard-accessible node controls, and responsive mobile-safe inspector layout.
- `src/components/search/GlobalSearchModal.tsx`: Theme-aware Command Palette (`⌘K`) indexing instant navigation commands (including `#reports` and `#knowledge`), `CURRICULUM_LESSONS`, all 60 `WORLDS_REGISTRY` labs, and `GLOSSARY_TERMS`.
- `src/components/challenges/ChallengePanel.tsx`, `src/components/knowledge/KnowledgeMap.tsx`: Unified theme-aware challenge verification drawer and curriculum knowledge dependency map using semantic `--zorg-*` tokens and mobile-safe scroll framing.
- `src/components/range/CyberRange.tsx`, `src/components/range/twin/DeviceNavigator.tsx`, `src/components/range/twin/SchematicView2D.tsx`, `src/components/range/twin/DeviceInspector.tsx`, `src/components/range/twin/VirtualMachineConsole.tsx`, `src/components/range/twin/KerberosInspector.tsx`, `src/components/range/twin/EventViewer.tsx`, `src/components/range/twin/TaskManager.tsx`, `src/components/range/twin/ActiveDirectoryConsole.tsx`, `src/components/range/twin/Dc01Inspector.tsx`, `src/components/range/twin/GroupPolicyConsole.tsx`, `src/components/range/twin/ResultantSetOfPolicy.tsx`, `src/components/range/twin/FileExplorer.tsx`, `src/components/range/twin/ServicesConsole.tsx`: Enterprise Digital Twin Cyber Range workspace, 42U rack schematic, inventory navigator, network CLI, RDP VM console, AD/DC/GPO/RSoP/File Explorer/Services consoles, Kerberos inspector, Event Viewer, and Task Manager migrated to semantic `--zorg-*` tokens with tabular numerals and `dir="ltr"` isolation.
- `src/components/universe/UniverseExplorer.tsx`, `src/components/glossary/GlossaryView.tsx`, `src/components/paths/LearningPathsView.tsx`, `src/components/curriculum/LessonView.tsx`, `src/simulations/containers/ContainerWorldMap.tsx`, `src/simulations/cloud/CloudWorldMap.tsx`, `src/simulations/devsecops/DevSecOpsWorldMap.tsx`, `src/simulations/windows/WindowsWorldMap.tsx`, `src/simulations/identity/ActiveDirectoryWorldMap.tsx`, `src/simulations/soc/SocWorldMap.tsx`, `src/simulations/appsec/AppSecWorldMap.tsx`, `src/simulations/linux/LinuxWorldMap.tsx`, `src/simulations/networking/NetworkingWorldMap.tsx`: Core directory, glossary, learning tracks, lesson shell, and all primary world hubs migrated to semantic `--zorg-*` tokens and unboxed metadata labels.
- `src/index.css`: Semantic CSS design token architecture (`--zorg-*`) with Tailwind v4 `@custom-variant dark` and legacy backward-compatibility theme rules.

