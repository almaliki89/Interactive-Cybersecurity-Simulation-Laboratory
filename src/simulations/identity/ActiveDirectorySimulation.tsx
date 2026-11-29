import React, { useState } from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import { ActiveDirectoryWorldMap } from './ActiveDirectoryWorldMap';
import { DirectoryExplorer } from './DirectoryExplorer';
import { UsersComputersLab } from './UsersComputersLab';
import { GroupMembershipGraph } from './GroupMembershipGraph';
import { AuthVsAuthorizationLab } from './AuthVsAuthorizationLab';
import { KerberosSimulation } from './KerberosSimulation';
import { LdapVisualizer } from './LdapVisualizer';
import { GroupPolicyLab } from './GroupPolicyLab';
import { TrustRelationshipsLab } from './TrustRelationshipsLab';
import { IdentitySecurityLab } from './IdentitySecurityLab';
import { ActiveDirectoryEventLogLab } from './ActiveDirectoryEventLogLab';
import { ActiveDirectoryMasterChallenge } from './ActiveDirectoryMasterChallenge';
import { ActiveDirectoryEvent } from './logic/eventlog';
import { Key } from 'lucide-react';
import { ActiveDirectory3DRange } from './components/ActiveDirectory3DRange';
import { KerberoastingLab } from './KerberoastingLab';
import { DcsyncGoldenTicketLab } from './DcsyncGoldenTicketLab';
import { WebAuthnLab } from './WebAuthnLab';
import { BiometricSecurityLab } from './BiometricSecurityLab';
import { LabShellBar } from '../../components/ui/LabShellBar';

export const ActiveDirectorySimulation: React.FC = () => {
  const language = useSimulationStore((s) => s.language);
  const isAr = language === 'ar';

  const [activeView, setActiveView] = useState<string>('map');

  const navItems = [
    { id: 'map', nameEn: 'World Map', nameAr: 'خارطة المنظومة' },
    { id: 'ad_3d_range', nameEn: '3D Domain Range', nameAr: 'نطاق الدومين 3D' },
    { id: 'directory', nameEn: 'Directory Explorer', nameAr: 'مستكشف الدليل' },
    { id: 'users', nameEn: 'Users & Computers', nameAr: 'المستخدمون والحواسيب' },
    { id: 'groups', nameEn: 'Group Graph', nameAr: 'تداخل المجموعات' },
    { id: 'auth', nameEn: 'Auth vs Authz', nameAr: 'المصادقة والتفويض' },
    { id: 'kerberos', nameEn: 'Kerberos 3-Tier', nameAr: 'مصادقة Kerberos' },
    { id: 'ldap', nameEn: 'LDAP Queries', nameAr: 'استعلامات LDAP' },
    { id: 'gpo', nameEn: 'Group Policy', nameAr: 'سياسات GPO' },
    { id: 'trusts', nameEn: 'Domain Trusts', nameAr: 'علاقات الثقة' },
    { id: 'risks', nameEn: 'Identity Risk', nameAr: 'مخاطر الهوية' },
    { id: 'kerberoast', nameEn: 'Kerberoasting Attack', nameAr: 'هجوم Kerberoasting' },
    { id: 'dcsync', nameEn: 'DCSync & Golden Ticket', nameAr: 'هجوم DCSync والتذكرة الذهبية' },
    { id: 'webauthn', nameEn: 'FIDO2 / Passkeys', nameAr: 'مفاتيح المرور Passkeys' },
    { id: 'biometrics', nameEn: 'Biometric PAD Security', nameAr: 'أمن السمات الحيوية PAD' },
    { id: 'eventlog', nameEn: 'Event Logs', nameAr: 'سجل الأحداث' },
    { id: 'challenge', nameEn: 'Master Challenge', nameAr: 'التحدي الشامل' },
  ];

  return (
    <div className="flex-1 flex flex-col h-full zorg-canvas text-[var(--zorg-text-primary)] overflow-hidden select-none">
      <LabShellBar
        barTestId="ad-shell-bar"
        title={isAr ? 'مختبر الدليل النشط والهوية (Active Directory)' : 'Active Directory & IAM Lab'}
        icon={Key}
        onBack={activeView !== 'map' ? () => setActiveView('map') : undefined}
        backLabel={isAr ? 'الخريطة' : 'Map'}
        backTestId="ad-back-to-map-btn"
        tabs={navItems.map((item) => ({
          id: item.id,
          label: isAr ? item.nameAr : item.nameEn,
        }))}
        activeTabId={activeView}
        onSelectTab={setActiveView}
      />

      {/* Main Container Views */}
      <div className="flex-1 overflow-y-auto">
        {activeView === 'map' && (
          <ActiveDirectoryWorldMap onSelectLab={(labId) => setActiveView(labId)} />
        )}

        {activeView === 'ad_3d_range' && (
          <ActiveDirectory3DRange />
        )}

        {activeView === 'directory' && (
          <DirectoryExplorer
            onBackToMap={() => setActiveView('map')}
            onNavigateToKerberos={() => setActiveView('kerberos')}
          />
        )}

        {activeView === 'users' && (
          <UsersComputersLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToAuth={() => setActiveView('auth')}
          />
        )}

        {activeView === 'groups' && (
          <GroupMembershipGraph
            onBackToMap={() => setActiveView('map')}
            onNavigateToAuth={() => setActiveView('auth')}
          />
        )}

        {activeView === 'auth' && (
          <AuthVsAuthorizationLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToKerberos={() => setActiveView('kerberos')}
          />
        )}

        {activeView === 'kerberos' && (
          <KerberosSimulation
            onBackToMap={() => setActiveView('map')}
            onNavigateToAuthz={() => setActiveView('auth')}
          />
        )}

        {activeView === 'ldap' && (
          <LdapVisualizer onBackToMap={() => setActiveView('map')} />
        )}

        {activeView === 'gpo' && (
          <GroupPolicyLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToChallenge={() => setActiveView('challenge')}
          />
        )}

        {activeView === 'trusts' && (
          <TrustRelationshipsLab onBackToMap={() => setActiveView('map')} />
        )}

        {activeView === 'risks' && (
          <IdentitySecurityLab
            onBackToMap={() => setActiveView('map')}
            onNavigateToChallenge={() => setActiveView('challenge')}
          />
        )}

        {activeView === 'eventlog' && (
          <ActiveDirectoryEventLogLab
            onBackToMap={() => setActiveView('map')}
          />
        )}

        {activeView === 'kerberoast' && (
          <KerberoastingLab />
        )}

        {activeView === 'dcsync' && (
          <DcsyncGoldenTicketLab />
        )}

        {activeView === 'webauthn' && (
          <WebAuthnLab language={language} />
        )}

        {activeView === 'biometrics' && (
          <BiometricSecurityLab language={language} />
        )}

        {activeView === 'challenge' && (
          <ActiveDirectoryMasterChallenge
            onBackToMap={() => setActiveView('map')}
            onNavigateToLab={(labId) => setActiveView(labId)}
          />
        )}
      </div>
    </div>
  );
};
