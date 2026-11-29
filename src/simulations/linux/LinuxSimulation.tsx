import React, { useState } from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import { LinuxWorldMap } from './LinuxWorldMap';
import { FilesystemExplorer } from './FilesystemExplorer';
import { UsersGroupsLab } from './UsersGroupsLab';
import { PermissionsLab } from './PermissionsLab';
import { SudoPolicyLab } from './SudoPolicyLab';
import { ProcessTreeLab } from './ProcessTreeLab';
import { ServiceExposureLab } from './ServiceExposureLab';
import { LinuxLogLab } from './LinuxLogLab';
import { LinuxHardeningChallenge } from './LinuxHardeningChallenge';
import { Terminal } from 'lucide-react';
import { LabShellBar } from '../../components/ui/LabShellBar';

export const LinuxSimulation: React.FC = () => {
  const language = useSimulationStore((s) => s.language);
  const isAr = language === 'ar';

  const [activeView, setActiveView] = useState<string>('map');

  const navItems = [
    { id: 'map', nameEn: 'World Map', nameAr: 'خارطة المنظومة' },
    { id: 'fs', nameEn: 'Filesystem', nameAr: 'نظام الملفات' },
    { id: 'users', nameEn: 'Users & Groups', nameAr: 'المستخدمون والمجموعات' },
    { id: 'permissions', nameEn: 'POSIX Perms', nameAr: 'أذونات POSIX' },
    { id: 'sudo', nameEn: 'Sudo Policy', nameAr: 'سياسات Sudo' },
    { id: 'processes', nameEn: 'Process Tree', nameAr: 'شجرة العمليات' },
    { id: 'services', nameEn: 'Service Exposure', nameAr: 'كشف الخدمات' },
    { id: 'logs', nameEn: 'Audit Logs', nameAr: 'سجلات التدقيق' },
    { id: 'challenge', nameEn: 'Hardening Challenge', nameAr: 'تحدي التحصين' },
  ];

  return (
    <div className="flex-1 flex flex-col h-full zorg-canvas text-[var(--zorg-text-primary)] overflow-hidden select-none">
      <LabShellBar
        barTestId="linux-shell-bar"
        title={isAr ? 'مختبر أمن نظام لينكس (Linux Security)' : 'Linux Security & Hardening Lab'}
        icon={Terminal}
        onBack={activeView !== 'map' ? () => setActiveView('map') : undefined}
        backLabel={isAr ? 'الخريطة' : 'Map'}
        backTestId="linux-back-to-map-btn"
        tabs={navItems.map((item) => ({
          id: item.id,
          label: isAr ? item.nameAr : item.nameEn,
        }))}
        activeTabId={activeView}
        onSelectTab={setActiveView}
      />

      {/* Main Container Views */}
      <div className="flex-1 overflow-y-auto">
        {activeView === 'map' && <LinuxWorldMap onSelectLab={(labId) => setActiveView(labId)} />}
        {activeView === 'fs' && <FilesystemExplorer onBackToMap={() => setActiveView('map')} />}
        {activeView === 'users' && <UsersGroupsLab onBackToMap={() => setActiveView('map')} />}
        {activeView === 'permissions' && <PermissionsLab onBackToMap={() => setActiveView('map')} />}
        {activeView === 'sudo' && <SudoPolicyLab onBackToMap={() => setActiveView('map')} />}
        {activeView === 'processes' && <ProcessTreeLab onBackToMap={() => setActiveView('map')} />}
        {activeView === 'services' && <ServiceExposureLab onBackToMap={() => setActiveView('map')} />}
        {activeView === 'logs' && <LinuxLogLab onBackToMap={() => setActiveView('map')} />}
        {activeView === 'challenge' && (
          <LinuxHardeningChallenge
            onBackToMap={() => setActiveView('map')}
            onNavigateToLab={(labId) => setActiveView(labId)}
          />
        )}
      </div>
    </div>
  );
};
