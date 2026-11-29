import React, { useState } from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import {
  Network,
  Split,
  Route,
  Layers,
  Server,
  Globe,
  Zap,
  ShieldCheck,
  Award,
  Binary,
  Cpu,
  ArrowLeft,
  ArrowRight,
  Radio,
  Wifi,
  Satellite,
  Anchor,
  Car,
  Compass,
  Target,
  Building2,
} from 'lucide-react';

import { ArpSimulation } from './ArpSimulation';
import { Ipv4Visualizer } from './Ipv4Visualizer';
import { SubnettingLab } from './SubnettingLab';
import { RoutingLab } from './RoutingLab';
import { SwitchingLab } from './SwitchingLab';
import { VlanLab } from './VlanLab';
import { DhcpSimulation } from './DhcpSimulation';
import { NatSimulation } from './NatSimulation';
import { UdpSimulation } from './UdpSimulation';
import { PortsServicesLab } from './PortsServicesLab';
import { IcsScadaLab } from './IcsScadaLab';
import { Telecommunications5gLab } from './Telecommunications5gLab';
import { AerospaceSatelliteLab } from './AerospaceSatelliteLab';
import { MaritimeSecurityLab } from './MaritimeSecurityLab';
import { AutomotiveCanLab } from './AutomotiveCanLab';
import { GnssSpoofingLab } from './GnssSpoofingLab';
import { DroneHijackMavlinkLab } from './DroneHijackMavlinkLab';
import { Telecom6gOranLab } from './Telecom6gOranLab';
import { SmartCityUrbanLab } from './SmartCityUrbanLab';
import { NexoraBranchMasterChallenge } from './NexoraBranchMasterChallenge';

import { TcpSimulation } from '../tcp/TcpSimulation';
import { DnsSimulation } from '../dns/DnsSimulation';
import { FirewallSimulation } from '../firewall/FirewallSimulation';
import { HttpSimulation } from '../http/HttpSimulation';
import { TlsSimulation } from '../tls/TlsSimulation';

type LabKey =
  | 'overview'
  | 'arp'
  | 'ipv4'
  | 'subnetting'
  | 'routing'
  | 'switching'
  | 'vlan'
  | 'dhcp'
  | 'nat'
  | 'udp'
  | 'ports_services'
  | 'tcp'
  | 'dns'
  | 'http'
  | 'tls'
  | 'firewall'
  | 'ics_scada'
  | 'telecom_5g'
  | 'satellite'
  | 'maritime'
  | 'automotive_can'
  | 'gnss_spoofing'
  | 'drone_hijack'
  | 'telecom_6g'
  | 'smart_city'
  | 'nexora_master';

export const NetworkingWorldMap: React.FC = () => {
  const language = useSimulationStore((s) => s.language);
  const isAr = language === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const [activeLab, setActiveLab] = useState<LabKey>('overview');

  const clusters = [
    {
      id: 'addressing',
      titleAr: '1. العناوين والنطاقات (Addressing)',
      titleEn: '1. Addressing & Boundaries',
      items: [
        { key: 'ipv4', nameAr: 'عناوين IPv4 الثنائية', nameEn: 'IPv4 Binary Visualizer', icon: Binary },
        { key: 'subnetting', nameAr: 'تقسيم الشبكات Subnetting', nameEn: 'Subnetting & VLSM Lab', icon: Split },
      ],
    },
    {
      id: 'lan',
      titleAr: '2. شبكات اللان والمبدلات (LAN & Switching)',
      titleEn: '2. LAN & Layer 2 Switching',
      items: [
        { key: 'arp', nameAr: 'بروتوكول ARP والعناوين', nameEn: 'ARP Resolution & Cache', icon: Network },
        { key: 'switching', nameAr: 'جدول المبدل CAM Table', nameEn: 'L2 Switch CAM Table Lab', icon: Cpu },
        { key: 'vlan', nameAr: 'شبكات VLAN والتوجيه', nameEn: 'VLAN Segmentation Lab', icon: Layers },
      ],
    },
    {
      id: 'routing',
      titleAr: '3. التوجيه والموجهات (Routing)',
      titleEn: '3. IP Routing & Forwarding',
      items: [{ key: 'routing', nameAr: 'توجيه الحزم وقرارات LPM', nameEn: 'Routing Tables & LPM Lab', icon: Route }],
    },
    {
      id: 'transport',
      titleAr: '4. بروتوكولات النقل (Transport Layer)',
      titleEn: '4. Transport Layer (TCP/UDP)',
      items: [
        { key: 'tcp', nameAr: 'مصافحة TCP الثلاثية', nameEn: 'TCP 3-Way Handshake', icon: Zap },
        { key: 'udp', nameAr: 'بروتوكول UDP ودفق البيانات', nameEn: 'UDP Datagram Flow', icon: Zap },
      ],
    },
    {
      id: 'services',
      titleAr: '5. الخدمات والتهيئة (Services & DNS)',
      titleEn: '5. Network Services & Ports',
      items: [
        { key: 'dhcp', nameAr: 'تأجير العناوين DHCP DORA', nameEn: 'DHCP DORA Lease Engine', icon: Server },
        { key: 'dns', nameAr: 'حل النطاقات DNS Resolution', nameEn: 'DNS Resolution Engine', icon: Globe },
        { key: 'ports_services', nameAr: 'المنافذ والخدمات Ports & Services', nameEn: 'Ports & Services Lab', icon: Server },
      ],
    },
    {
      id: 'webtraffic',
      titleAr: '6. حركة الويب والترجمة (Web & NAT)',
      titleEn: '6. Web Traffic & NAT Gateway',
      items: [
        { key: 'http', nameAr: 'دورة حياة HTTP Headers', nameEn: 'HTTP Request Lifecycle', icon: Globe },
        { key: 'tls', nameAr: 'مصافحة TLS المشفرة', nameEn: 'TLS 1.3 Encryption', icon: Globe },
        { key: 'nat', nameAr: 'ترجمة العناوين NAT / PAT', nameEn: 'NAT Gateway Engine', icon: Globe },
      ],
    },
    {
      id: 'security',
      titleAr: '7. أمن الشبكة والتحدي الرئيسي (Security & Master Challenge)',
      titleEn: '7. Perimeter Security & Master Challenge',
      items: [
        { key: 'firewall', nameAr: 'جدار الحماية وقواعد ACL', nameEn: 'Firewall ACL Engine', icon: ShieldCheck },
        { key: 'ics_scada', nameAr: 'أمن الشبكات الصناعية SCADA / ICS', nameEn: 'OT & SCADA Security Lab', icon: Radio },
        { key: 'telecom_5g', nameAr: 'أمن شبكات الاتصالات 5G Core', nameEn: '5G Core Telecom Security Lab', icon: Wifi },
        { key: 'satellite', nameAr: 'أمن الأقمار الصناعية والفضاء Aerospace', nameEn: 'Satellite & Aerospace Lab', icon: Satellite },
        { key: 'maritime', nameAr: 'أمن السفن والملاحة البحرية Maritime', nameEn: 'Maritime & Vessel Security Lab', icon: Anchor },
        { key: 'automotive_can', nameAr: 'أمن شبكات السيارات CAN Bus & V2X', nameEn: 'Automotive CAN & V2X Lab', icon: Car },
        { key: 'gnss_spoofing', nameAr: 'تزييف الملاحة الفضائية وحرب الترددات GNSS', nameEn: 'GNSS Satellite Spoofing & EW Lab', icon: Compass },
        { key: 'drone_hijack', nameAr: 'اختطاف الدرونز وحقن MAVLink', nameEn: 'Drone Hijacking & MAVLink Lab', icon: Target },
        { key: 'telecom_6g', nameAr: 'أمن شبكات 6G ومعمارية O-RAN', nameEn: '6G O-RAN Security Lab', icon: Network },
        { key: 'smart_city', nameAr: 'أمن المدن الذكية والبنية الحضرية', nameEn: 'Smart City & Urban Lab', icon: Building2 },
        { key: 'nexora_master', nameAr: 'التحدي الرئيسي: شبكة NEXORA', nameEn: 'NEXORA Master Challenge', icon: Award },
      ],
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto zorg-canvas text-[var(--zorg-text-primary)] p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="rounded-2xl bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400 text-xs font-mono font-semibold">
              <Network className="w-4 h-4 shrink-0" />
              <span>
                {isAr
                  ? 'العالم ٣ · النطاق B (الشبكات والبنية التحتية) · ZORG'
                  : 'World 3 · Domain B (Networking & Infrastructure) · ZORG'}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-[var(--zorg-text-primary)] tracking-tight">
              {isAr ? 'خريطة كون الشبكات السيبرانية الكاملة' : 'Complete Interactive Cybersecurity Networking Universe'}
            </h1>
            <p className="text-[var(--zorg-text-secondary)] text-sm">
              {isAr
                ? 'استكشف كافة مفاهيم وتجارب ومختبرات الشبكات المترابطة: العناوين، اللان، التوجيه، بروتوكولات النقل، والتحدي الرئيسي.'
                : 'Explore interconnected networking concepts: Addressing, L2 Switching, Routing, TCP/UDP, Services, and the Master Challenge.'}
            </p>
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveLab('overview')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeLab === 'overview'
                  ? 'bg-cyan-600 text-white'
                  : 'bg-[var(--zorg-bg-elevated)] text-[var(--zorg-text-secondary)] hover:text-[var(--zorg-text-primary)] border border-[var(--zorg-border-subtle)]'
              }`}
            >
              {isAr ? 'الخريطة العامة' : 'World Overview Map'}
            </button>
            <button
              type="button"
              onClick={() => setActiveLab('nexora_master')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                activeLab === 'nexora_master'
                  ? 'bg-amber-600 text-white'
                  : 'bg-[var(--zorg-bg-elevated)] text-amber-600 dark:text-amber-400 border border-amber-500/30 hover:border-amber-500/60'
              }`}
            >
              <Award className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'التحدي الرئيسي (NEXORA)' : 'Master Challenge'}</span>
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        {activeLab === 'overview' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clusters.map((c) => (
              <div
                key={c.id}
                className="zorg-card border-[var(--zorg-border-subtle)] p-5 rounded-xl space-y-4"
              >
                <h2 className="text-sm font-bold text-cyan-600 dark:text-cyan-400 border-b border-[var(--zorg-border-subtle)] pb-2.5">
                  {isAr ? c.titleAr : c.titleEn}
                </h2>

                <div className="space-y-2">
                  {c.items.map((item) => {
                    const IconComp = item.icon;
                    return (
                      <button
                        type="button"
                        key={item.key}
                        onClick={() => setActiveLab(item.key as LabKey)}
                        className="w-full text-start flex items-center justify-between gap-2 p-3 rounded-lg bg-[var(--zorg-bg-elevated)] hover:border-cyan-500/40 border border-[var(--zorg-border-subtle)] transition-colors group cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <IconComp className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                          <span className="text-xs font-bold text-[var(--zorg-text-primary)] group-hover:text-cyan-600 dark:group-hover:text-cyan-300 truncate">
                            {isAr ? item.nameAr : item.nameEn}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-cyan-600 dark:text-cyan-400 flex items-center gap-1 shrink-0">
                          <span>{isAr ? 'تشغيل' : 'Launch'}</span>
                          <ArrowIcon className="w-3 h-3 shrink-0" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setActiveLab('overview')}
              className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1.5 bg-[var(--zorg-bg-surface)] px-3 py-1.5 rounded-lg border border-[var(--zorg-border-subtle)] w-fit transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180 shrink-0" />
              <span>{isAr ? 'العودة لخريطة الشبكات' : 'Back to Networking World Map'}</span>
            </button>

            {activeLab === 'arp' && <ArpSimulation />}
            {activeLab === 'ipv4' && <Ipv4Visualizer />}
            {activeLab === 'subnetting' && <SubnettingLab />}
            {activeLab === 'routing' && <RoutingLab />}
            {activeLab === 'switching' && <SwitchingLab />}
            {activeLab === 'vlan' && <VlanLab />}
            {activeLab === 'dhcp' && <DhcpSimulation />}
            {activeLab === 'nat' && <NatSimulation />}
            {activeLab === 'udp' && <UdpSimulation />}
            {activeLab === 'ports_services' && <PortsServicesLab />}
            {activeLab === 'tcp' && <TcpSimulation />}
            {activeLab === 'dns' && <DnsSimulation />}
            {activeLab === 'http' && <HttpSimulation />}
            {activeLab === 'tls' && <TlsSimulation />}
            {activeLab === 'firewall' && <FirewallSimulation />}
            {activeLab === 'ics_scada' && <IcsScadaLab language={language} />}
            {activeLab === 'telecom_5g' && <Telecommunications5gLab language={language} />}
            {activeLab === 'satellite' && <AerospaceSatelliteLab language={language} />}
            {activeLab === 'maritime' && <MaritimeSecurityLab language={language} />}
            {activeLab === 'automotive_can' && <AutomotiveCanLab language={language} />}
            {activeLab === 'gnss_spoofing' && <GnssSpoofingLab language={language} />}
            {activeLab === 'drone_hijack' && <DroneHijackMavlinkLab language={language} />}
            {activeLab === 'telecom_6g' && <Telecom6gOranLab language={language} />}
            {activeLab === 'smart_city' && <SmartCityUrbanLab language={language} />}
            {activeLab === 'nexora_master' && <NexoraBranchMasterChallenge />}
          </div>
        )}
      </div>
    </div>
  );
};

