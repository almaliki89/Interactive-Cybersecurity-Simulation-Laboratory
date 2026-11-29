/**
 * OMEGA V14 — Containers & Kubernetes Security World
 * ContainerSimulation.tsx
 *
 * Primary router component for World 20 (Containers & Kubernetes Security).
 * Dispatches between ContainerWorldMap and the 16 interactive specialized labs.
 */

import React, { useState } from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import { ContainerWorldMap } from './ContainerWorldMap';
import { NamespaceIsolationLab } from './NamespaceIsolationLab';
import { CgroupsResourceLab } from './CgroupsResourceLab';
import { CapabilitiesLab } from './CapabilitiesLab';
import { ImageSecurityLab } from './ImageSecurityLab';
import { ContainerEscapeLab } from './ContainerEscapeLab';
import { ControlPlaneAuditLab } from './ControlPlaneAuditLab';
import { K8sRbacLab } from './K8sRbacLab';
import { PodSecurityLab } from './PodSecurityLab';
import { NetworkPolicyLab } from './NetworkPolicyLab';
import { K8sSecretsLab } from './K8sSecretsLab';
import { AdmissionControllerLab } from './AdmissionControllerLab';
import { RuntimeFalcoLab } from './RuntimeFalcoLab';
import { ServiceMeshMtlsLab } from './ServiceMeshMtlsLab';
import { K8sIncidentLab } from './K8sIncidentLab';
import { ContainerArchitectureLab } from './ContainerArchitectureLab';
import { ContainerMasterChallenge } from './ContainerMasterChallenge';
import { MicrovmIsolationLab } from './MicrovmIsolationLab';
import { Boxes } from 'lucide-react';
import { LabShellBar } from '../../components/ui/LabShellBar';

export const ContainerSimulation: React.FC = () => {
  const language = useSimulationStore((s) => s.language);
  const isAr = language === 'ar';
  const [activeTab, setActiveTab] = useState<string>('map');

  const renderActiveLab = () => {
    switch (activeTab) {
      case 'namespaces':
        return <NamespaceIsolationLab />;
      case 'cgroups':
        return <CgroupsResourceLab />;
      case 'capabilities':
        return <CapabilitiesLab />;
      case 'images':
        return <ImageSecurityLab />;
      case 'escape':
        return <ContainerEscapeLab />;
      case 'controlplane':
        return <ControlPlaneAuditLab />;
      case 'rbac':
        return <K8sRbacLab />;
      case 'podsecurity':
        return <PodSecurityLab />;
      case 'networkpolicy':
        return <NetworkPolicyLab />;
      case 'secrets':
        return <K8sSecretsLab />;
      case 'admission':
        return <AdmissionControllerLab />;
      case 'falco':
        return <RuntimeFalcoLab />;
      case 'servicemesh':
        return <ServiceMeshMtlsLab />;
      case 'incident':
        return <K8sIncidentLab />;
      case 'microvm':
        return <MicrovmIsolationLab language={language} />;
      case 'architecture':
        return <ContainerArchitectureLab />;
      case 'master':
        return <ContainerMasterChallenge />;
      case 'map':
      default:
        return <ContainerWorldMap onSelectLab={(labId) => setActiveTab(labId)} />;
    }
  };

  const navTabs = [
    { id: 'map', labelEn: 'Map Hub', labelAr: 'الخريطة' },
    { id: 'namespaces', labelEn: 'Namespaces', labelAr: 'المساحات' },
    { id: 'cgroups', labelEn: 'Cgroups', labelAr: 'الموارد' },
    { id: 'capabilities', labelEn: 'Capabilities', labelAr: 'صلاحيات النواة' },
    { id: 'images', labelEn: 'Images & CVEs', labelAr: 'الصور' },
    { id: 'escape', labelEn: 'Escape', labelAr: 'الهروب' },
    { id: 'microvm', labelEn: 'MicroVM / Kata', labelAr: 'عزل MicroVM' },
    { id: 'controlplane', labelEn: 'Control Plane', labelAr: 'التحكم' },
    { id: 'rbac', labelEn: 'RBAC', labelAr: 'صلاحيات RBAC' },
    { id: 'podsecurity', labelEn: 'Pod Security', labelAr: 'أمان الحزم' },
    { id: 'networkpolicy', labelEn: 'NetworkPolicy', labelAr: 'الشبكة' },
    { id: 'secrets', labelEn: 'Secrets', labelAr: 'الأسرار' },
    { id: 'admission', labelEn: 'Admission', labelAr: 'القبول' },
    { id: 'falco', labelEn: 'Falco eBPF', labelAr: 'الرصد' },
    { id: 'servicemesh', labelEn: 'Service Mesh', labelAr: 'الخدمات' },
    { id: 'incident', labelEn: 'Incident', labelAr: 'الحوادث' },
    { id: 'architecture', labelEn: 'Architecture', labelAr: 'المعمارية' },
    { id: 'master', labelEn: 'Master Challenge', labelAr: 'التحدي الشامل' },
  ];

  return (
    <div className="flex-1 flex flex-col h-full zorg-canvas overflow-hidden select-none">
      <LabShellBar
        title={isAr ? 'عالم أمن الحاويات وكوبرنيتيس (Nexora K8s)' : 'Container & Kubernetes Security World'}
        icon={Boxes}
        onBack={activeTab !== 'map' ? () => setActiveTab('map') : undefined}
        backLabel={isAr ? 'الخريطة' : 'Map'}
        tabs={navTabs.map((t) => ({ id: t.id, label: isAr ? t.labelAr : t.labelEn }))}
        activeTabId={activeTab}
        onSelectTab={setActiveTab}
      />

      {/* Lab Viewport */}
      <div className="flex-1 overflow-hidden flex flex-col">{renderActiveLab()}</div>
    </div>
  );
};
