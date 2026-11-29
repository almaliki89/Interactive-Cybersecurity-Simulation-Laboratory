/**
 * OMEGA V13 — Cloud Security World
 * CloudSimulation.tsx
 *
 * Thin router component for the Cloud Security World.
 * Dispatches between CloudWorldMap and the 16 interactive specialized labs.
 */

import React, { useState } from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import { CloudWorldMap } from './CloudWorldMap';
import { CloudAccountLab } from './CloudAccountLab';
import { CloudIamLab } from './CloudIamLab';
import { RoleAssumptionLab } from './RoleAssumptionLab';
import { CloudPolicyLab } from './CloudPolicyLab';
import { CloudNetworkLab } from './CloudNetworkLab';
import { SecurityGroupLab } from './SecurityGroupLab';
import { CloudStorageLab } from './CloudStorageLab';
import { SecretsSecurityLab } from './SecretsSecurityLab';
import { WorkloadIdentityLab } from './WorkloadIdentityLab';
import { CloudSsrfLab } from './CloudSsrfLab';
import { ZeroTrustMeshLab } from './ZeroTrustMeshLab';
import { CloudComputeLab } from './CloudComputeLab';
import { CloudLoggingLab } from './CloudLoggingLab';
import { CloudMisconfigurationLab } from './CloudMisconfigurationLab';
import { CloudDetectionLab } from './CloudDetectionLab';
import { CloudIncidentLab } from './CloudIncidentLab';
import { CloudArchitectureLab } from './CloudArchitectureLab';
import { CloudMasterChallenge } from './CloudMasterChallenge';
import { EbpfRuntimeLab } from '../containers/EbpfRuntimeLab';
import { ServerlessSecurityLab } from './ServerlessSecurityLab';
import { Cloud } from 'lucide-react';
import { LabShellBar } from '../../components/ui/LabShellBar';

export const CloudSimulation: React.FC = () => {
  const language = useSimulationStore((s) => s.language);
  const isAr = language === 'ar';
  const [activeTab, setActiveTab] = useState<string>('map');

  const renderActiveLab = () => {
    switch (activeTab) {
      case 'accounts':
        return <CloudAccountLab />;
      case 'iam':
        return <CloudIamLab />;
      case 'roles':
        return <RoleAssumptionLab />;
      case 'policies':
        return <CloudPolicyLab />;
      case 'network':
        return <CloudNetworkLab />;
      case 'secgroups':
        return <SecurityGroupLab />;
      case 'storage':
        return <CloudStorageLab />;
      case 'secrets':
        return <SecretsSecurityLab />;
      case 'workload':
      case 'ssrf':
        return <CloudSsrfLab />;
      case 'zerotrust':
        return <ZeroTrustMeshLab />;
      case 'ebpf':
        return <EbpfRuntimeLab language={language} />;
      case 'serverless':
        return <ServerlessSecurityLab language={language} />;
      case 'compute':
        return <CloudComputeLab />;
      case 'logging':
        return <CloudLoggingLab />;
      case 'misconfigs':
        return <CloudMisconfigurationLab />;
      case 'detection':
        return <CloudDetectionLab />;
      case 'incident':
        return <CloudIncidentLab />;
      case 'architecture':
        return <CloudArchitectureLab />;
      case 'master':
        return <CloudMasterChallenge />;
      case 'map':
      default:
        return <CloudWorldMap onSelectLab={(labId) => setActiveTab(labId)} />;
    }
  };

  const navTabs = [
    { id: 'map', labelEn: 'Map Hub', labelAr: 'الخريطة' },
    { id: 'accounts', labelEn: 'Accounts', labelAr: 'الحسابات' },
    { id: 'iam', labelEn: 'IAM', labelAr: 'الهويات' },
    { id: 'roles', labelEn: 'Roles', labelAr: 'الأدوار' },
    { id: 'policies', labelEn: 'Policies', labelAr: 'السياسات' },
    { id: 'network', labelEn: 'VPC', labelAr: 'الشبكة' },
    { id: 'secgroups', labelEn: 'SGs/NACLs', labelAr: 'جدران الحماية' },
    { id: 'storage', labelEn: 'Storage S3', labelAr: 'التخزين' },
    { id: 'secrets', labelEn: 'Secrets', labelAr: 'الأسرار' },
    { id: 'workload', labelEn: 'IMDS/SSRF', labelAr: 'بيانات التعريف' },
    { id: 'zerotrust', labelEn: 'Zero Trust Mesh', labelAr: 'شبكة الثقة الصفرية' },
    { id: 'ebpf', labelEn: 'eBPF Tracing', labelAr: 'تتبع eBPF' },
    { id: 'serverless', labelEn: 'Serverless', labelAr: 'الحوسبة بدون خادم' },
    { id: 'compute', labelEn: 'Compute', labelAr: 'الخوادم' },
    { id: 'logging', labelEn: 'CloudTrail', labelAr: 'السجلات' },
    { id: 'misconfigs', labelEn: 'CSPM Scan', labelAr: 'الفاحص' },
    { id: 'detection', labelEn: 'Detection', labelAr: 'الرصد' },
    { id: 'incident', labelEn: 'Incident', labelAr: 'الحوادث' },
    { id: 'architecture', labelEn: 'Architecture', labelAr: 'المعمارية' },
    { id: 'master', labelEn: 'Master Challenge', labelAr: 'التحدي الشامل' },
  ];

  return (
    <div className="flex-1 flex flex-col h-full zorg-canvas overflow-hidden select-none">
      <LabShellBar
        title={isAr ? 'عالم أمن الحوسبة السحابية (Nexora Cloud)' : 'Cloud Security World (Nexora Cloud)'}
        icon={Cloud}
        onBack={activeTab !== 'map' ? () => setActiveTab('map') : undefined}
        backLabel={isAr ? 'الخريطة' : 'Map'}
        tabs={navTabs.map((t) => ({ id: t.id, label: isAr ? t.labelAr : t.labelEn }))}
        activeTabId={activeTab}
        onSelectTab={setActiveTab}
      />

      {/* Main Lab Content */}
      <div className="flex-1 flex flex-col overflow-hidden">{renderActiveLab()}</div>
    </div>
  );
};
