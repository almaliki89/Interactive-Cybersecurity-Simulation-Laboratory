import React, { useState } from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import { WindowsWorldMap } from './WindowsWorldMap';
import { AccountsGroupsLab } from './AccountsGroupsLab';
import { AccessTokenVisualizer } from './AccessTokenVisualizer';
import { NtfsPermissionsLab } from './NtfsPermissionsLab';
import { WindowsProcessLab } from './WindowsProcessLab';
import { WindowsServicesLab } from './WindowsServicesLab';
import { WindowsFirewallLab } from './WindowsFirewallLab';
import { WindowsEventLogLab } from './WindowsEventLogLab';
import { WindowsHardeningChallenge } from './WindowsHardeningChallenge';
import { Monitor } from 'lucide-react';
import { LabShellBar } from '../../components/ui/LabShellBar';

export const WindowsSimulation: React.FC = () => {
  const language = useSimulationStore((s) => s.language);
  const isAr = language === 'ar';

  const [activeView, setActiveView] = useState<string>('map');

  const navItems = [
    { id: 'map', nameEn: 'World Map', nameAr: 'خارطة المنظومة' },
    { id: 'accounts', nameEn: 'Accounts & Groups', nameAr: 'الحسابات والمجموعات' },
    { id: 'token', nameEn: 'Access Token', nameAr: 'رمز الأمان (Token)' },
    { id: 'ntfs', nameEn: 'NTFS DACL', nameAr: 'أذونات NTFS' },
    { id: 'processes', nameEn: 'Process Tree', nameAr: 'شجرة العمليات' },
    { id: 'services', nameEn: 'Services', nameAr: 'الخدمات' },
    { id: 'firewall', nameEn: 'Firewall', nameAr: 'جدار الحماية' },
    { id: 'eventlog', nameEn: 'Event Logs', nameAr: 'سجل الأحداث' },
    { id: 'challenge', nameEn: 'Hardening Challenge', nameAr: 'تحدي التحصين' },
  ];

  return (
    <div className="flex-1 flex flex-col h-full zorg-canvas text-[var(--zorg-text-primary)] overflow-hidden select-none">
      <LabShellBar
        barTestId="windows-shell-bar"
        title={isAr ? 'مختبر أمن نظام ويندوز (Windows Security)' : 'Windows OS Security & Hardening Lab'}
        icon={Monitor}
        onBack={activeView !== 'map' ? () => setActiveView('map') : undefined}
        backLabel={isAr ? 'الخريطة' : 'Map'}
        backTestId="windows-back-to-map-btn"
        tabs={navItems.map((item) => ({
          id: item.id,
          label: isAr ? item.nameAr : item.nameEn,
        }))}
        activeTabId={activeView}
        onSelectTab={setActiveView}
      />

      {/* Main Container Views */}
      <div className="flex-1 overflow-y-auto">
        {activeView === 'map' && <WindowsWorldMap onSelectLab={(labId) => setActiveView(labId)} />}
        {activeView === 'accounts' && <AccountsGroupsLab onBackToMap={() => setActiveView('map')} />}
        {activeView === 'token' && (
          <AccessTokenVisualizer
            onBackToMap={() => setActiveView('map')}
            onNavigateToNtfs={() => setActiveView('ntfs')}
          />
        )}
        {activeView === 'ntfs' && <NtfsPermissionsLab onBackToMap={() => setActiveView('map')} />}
        {activeView === 'processes' && <WindowsProcessLab onBackToMap={() => setActiveView('map')} />}
        {activeView === 'services' && (
          <WindowsServicesLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToFirewall={() => setActiveView('firewall')}
          />
        )}
        {activeView === 'firewall' && <WindowsFirewallLab onBackToMap={() => setActiveView('map')} />}
        {activeView === 'eventlog' && <WindowsEventLogLab onBackToMap={() => setActiveView('map')} />}
        {activeView === 'challenge' && (
          <WindowsHardeningChallenge
            onBackToMap={() => setActiveView('map')}
            onNavigateToLab={(labId) => setActiveView(labId)}
          />
        )}
      </div>
    </div>
  );
};
