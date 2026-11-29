// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { EnterpriseSidebar } from '../EnterpriseSidebar';
import { Header } from '../../ui/Header';
import { LabShellBar } from '../../ui/LabShellBar';
import { GlobalSearchModal } from '../../search/GlobalSearchModal';
import { AppSecSimulation } from '../../../simulations/appsec/AppSecSimulation';
import { LinuxSimulation } from '../../../simulations/linux/LinuxSimulation';
import { WindowsSimulation } from '../../../simulations/windows/WindowsSimulation';
import { useSimulationStore } from '../../../stores/simulationStore';

describe('Enterprise Navigation Shell (Sidebar + Calm-Tech Header)', () => {
  beforeEach(() => {
    useSimulationStore.setState({
      language: 'ar',
      theme: 'modern',
      activeSimulationId: 'landing',
      activeLessonId: 'lesson-00-orientation',
      isSearchOpen: false,
      searchQuery: '',
      completedLessons: [],
      completedChallenges: [],
    });
  });

  afterEach(() => {
    cleanup();
  });

  it('auto-expands the operations group when a lab simulation becomes active', () => {
    act(() => {
      useSimulationStore.setState({ activeSimulationId: 'firewall' });
    });

    render(
      <EnterpriseSidebar
        collapsed={false}
        onToggleCollapse={() => {}}
        mobileOpen={false}
        onCloseMobile={() => {}}
      />
    );

    expect(screen.getByText('جدار الحماية وقواعد ACL')).toBeDefined();
  });

  it('switches active simulation and closes mobile drawer when a sidebar item is clicked', () => {
    const onCloseMobile = vi.fn();

    render(
      <EnterpriseSidebar
        collapsed={false}
        onToggleCollapse={() => {}}
        mobileOpen={true}
        onCloseMobile={onCloseMobile}
      />
    );

    const explorerButtons = screen.getAllByText('مستكشف العوالم الـ 60');
    fireEvent.click(explorerButtons[0]);

    expect(useSimulationStore.getState().activeSimulationId).toBe('explorer');
    expect(onCloseMobile).toHaveBeenCalled();
  });

  it('renders Header navigation and triggers GettingStartedGuide and optional mobile sidebar', () => {
    const onToggleMobileSidebar = vi.fn();

    render(<Header onToggleMobileSidebar={onToggleMobileSidebar} />);

    const menuButton = screen.getByLabelText('فتح القائمة');
    fireEvent.click(menuButton);

    const sidebarBtn = screen.getByLabelText('القائمة المتقدمة والتقدم');
    fireEvent.click(sidebarBtn);
    expect(onToggleMobileSidebar).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('zorg-user-guide-btn'));
    expect(screen.getByRole('dialog')).toBeDefined();
  });

  it('keeps Header concise with primary editorial navigation links', () => {
    render(<Header onToggleMobileSidebar={() => {}} />);

    expect(screen.getByText('الرئيسية')).toBeDefined();
    expect(screen.getByText('ابدأ هنا (المبتدئون)')).toBeDefined();
    expect(screen.getByText('المختبرات')).toBeDefined();
  });

  it('renders unified LabShellBar with tabs and back navigation', () => {
    const onBack = vi.fn();
    const onSelectTab = vi.fn();

    render(
      <LabShellBar
        title="Cloud Security"
        onBack={onBack}
        backLabel="Map"
        tabs={[
          { id: 'map', label: 'Map Hub' },
          { id: 'iam', label: 'IAM' },
        ]}
        activeTabId="map"
        onSelectTab={onSelectTab}
      />
    );

    fireEvent.click(screen.getByText('Map'));
    expect(onBack).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('IAM'));
    expect(onSelectTab).toHaveBeenCalledWith('iam');
  });

  it('handles large tab lists in LabShellBar and selects trailing tabs without error', () => {
    const onSelectTab = vi.fn();
    const manyTabs = Array.from({ length: 16 }, (_, idx) => ({
      id: `tab-${idx}`,
      label: `Module ${idx}`,
    }));

    render(
      <LabShellBar
        title="Container Security"
        tabs={manyTabs}
        activeTabId="tab-0"
        onSelectTab={onSelectTab}
      />
    );

    fireEvent.click(screen.getByText('Module 15'));
    expect(onSelectTab).toHaveBeenCalledWith('tab-15');
  });

  it('triggers local progress backup export and inline feedback in EnterpriseSidebar', async () => {
    const createObjectUrlSpy = vi.fn().mockReturnValue('blob:mock-url');
    const revokeObjectUrlSpy = vi.fn();
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: createObjectUrlSpy,
      revokeObjectURL: revokeObjectUrlSpy,
    });

    render(
      <EnterpriseSidebar
        collapsed={false}
        onToggleCollapse={() => {}}
        mobileOpen={false}
        onCloseMobile={() => {}}
      />
    );

    const exportBtn = screen.getByTestId('export-progress-btn');
    fireEvent.click(exportBtn);

    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('backup-feedback-banner').textContent).toContain('تم تصدير نسخة التقدم بنجاح');

    const fileInput = screen.getByTestId('import-progress-input') as HTMLInputElement;
    const badFile = new File(['{not-valid-json'], 'backup.json', { type: 'application/json' });
    Object.defineProperty(badFile, 'text', { value: async () => '{not-valid-json' });

    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [badFile] } });
    });

    expect(screen.getByTestId('backup-feedback-banner').textContent).toContain('ملف النسخة غير صالح أو تالف');
    vi.unstubAllGlobals();
  });

  it('opens GlobalSearchModal on Ctrl+K, indexes curriculum lessons, and launches reports or lessons', () => {
    render(<GlobalSearchModal />);

    expect(screen.queryByTestId('global-search-modal')).toBeNull();

    act(() => {
      fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    });

    expect(screen.getByTestId('global-search-modal')).toBeDefined();

    // Launch Reports & Analytics command directly
    fireEvent.click(screen.getByTestId('search-cmd-open_reports'));
    expect(useSimulationStore.getState().activeSimulationId).toBe('reports');
    expect(useSimulationStore.getState().isSearchOpen).toBe(false);

    // Re-open, filter for CIA Triad lesson, and launch it
    act(() => {
      useSimulationStore.setState({ isSearchOpen: true, searchQuery: 'lesson-01-cia-triad' });
    });

    fireEvent.click(screen.getByTestId('search-lesson-lesson-01-cia-triad'));
    expect(useSimulationStore.getState().activeLessonId).toBe('lesson-01-cia-triad');
    expect(useSimulationStore.getState().activeSimulationId).toBe('lesson');
  });

  it('renders AppSecSimulation and LinuxSimulation with unified LabShellBar and back navigation', () => {
    render(<AppSecSimulation />);
    expect(screen.getByTestId('appsec-shell-bar')).toBeDefined();
    expect(screen.queryByTestId('appsec-back-to-map-btn')).toBeNull();

    fireEvent.click(screen.getByText('أمن GraphQL'));
    expect(screen.getByTestId('appsec-back-to-map-btn')).toBeDefined();
    fireEvent.click(screen.getByTestId('appsec-back-to-map-btn'));
    expect(screen.queryByTestId('appsec-back-to-map-btn')).toBeNull();

    cleanup();

    render(<LinuxSimulation />);
    expect(screen.getByTestId('linux-shell-bar')).toBeDefined();
    fireEvent.click(screen.getByText('سجلات التدقيق'));
    expect(screen.getByTestId('linux-back-to-map-btn')).toBeDefined();

    cleanup();

    render(<WindowsSimulation />);
    expect(screen.getByTestId('windows-shell-bar')).toBeDefined();
    expect(screen.queryByTestId('windows-back-to-map-btn')).toBeNull();
    fireEvent.click(screen.getByText('الخدمات'));
    expect(screen.getByTestId('windows-back-to-map-btn')).toBeDefined();
    fireEvent.click(screen.getByTestId('windows-back-to-map-btn'));
    expect(screen.queryByTestId('windows-back-to-map-btn')).toBeNull();
  });
});
