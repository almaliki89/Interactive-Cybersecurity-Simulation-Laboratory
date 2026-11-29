import React from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import {
  Activity,
  Search,
  ShieldAlert,
  ShieldCheck,
  Shield,
  Layers,
  Compass,
  Server,
  Key,
  Radio,
  Clock,
  Sliders,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';

interface SocWorldMapProps {
  onSelectLab: (labId: string) => void;
}

export const SocWorldMap: React.FC<SocWorldMapProps> = ({ onSelectLab }) => {
  const language = useSimulationStore((s) => s.language);
  const isAr = language === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const labClusters = [
    {
      clusterNameEn: 'Security Operations Workstation',
      clusterNameAr: 'منصة إدارة العمليات الأمنية والتحقيق',
      descriptionEn: 'Integrated analyst workstation for alert triage, investigation, and incident response.',
      descriptionAr: 'منصة العمل الموحدة للمحللين لفرز التنبيهات والتحقيق والاحتواء.',
      labs: [
        {
          id: 'workstation',
          titleEn: 'SOC Investigation Workstation',
          titleAr: 'منصة التحقيق في العمليات الأمنية',
          subtitleEn: 'Unified analyst console for triage, timeline, and forensics correlation',
          subtitleAr: 'واجهة المحلل الموحدة لفرز التنبيهات والخط الزمني للأدلة',
          icon: ShieldAlert,
          category: 'Operations Hub',
        },
      ],
    },
    {
      clusterNameEn: 'Telemetry Ingestion & SIEM Core',
      clusterNameAr: 'طبقة تدفق السجلات ومحرك SIEM المركزي',
      descriptionEn: 'Unified cross-world telemetry normalization, enrichment, and safe querying.',
      descriptionAr: 'استيعاب السجلات وتطبيعها وإثراؤها والبحث الآمن في قاعدة SIEM.',
      labs: [
        {
          id: 'ingestion',
          titleEn: '1. Telemetry Ingestion & Normalization',
          titleAr: '1. استيعاب وتطبيع سجلات الأنظمة',
          subtitleEn: 'Windows, Linux, AD, Network & AppSec -> Unified Common Schema',
          subtitleAr: 'تحويل السجلات المتنوعة إلى هيكل بيانات أمني موحد',
          icon: Activity,
          category: 'Ingestion Pipeline',
        },
        {
          id: 'explorer',
          titleEn: '2. SIEM Telemetry Explorer',
          titleAr: '2. مستكشف سجلات SIEM والبحث المتقدم',
          subtitleEn: 'Safe structured query syntax: field = val AND field2 > val',
          subtitleAr: 'البحث والاستعلام السريع وتصفية السجلات عبر النطاقات',
          icon: Search,
          category: 'Query Engine',
        },
      ],
    },
    {
      clusterNameEn: 'Detection Engineering & Triage',
      clusterNameAr: 'هندسة الكشف وفرز التنبيهات الأمنية',
      descriptionEn: 'Deterministic threshold, sequence, and single-event rule evaluation.',
      descriptionAr: 'قواعد الاكتشاف الحتمية ومصفوفة فرز وتصنيف التنبيهات.',
      labs: [
        {
          id: 'detection_rules',
          titleEn: '3. Detection Rules & Alert Generation',
          titleAr: '3. قواعد الاكتشاف وتوليد التنبيهات',
          subtitleEn: 'Thresholds, sliding time windows & sequence evaluation',
          subtitleAr: 'ضبط عتبات التكرار والنوافذ الزمنية ومطابقة التسلسل',
          icon: ShieldAlert,
          category: 'Detection Engine',
        },
        {
          id: 'alert_triage',
          titleEn: '4. Alert Triage & Prioritization',
          titleAr: '4. فرز وتصنيف أولويات التنبيهات',
          subtitleEn: 'Deterministic scoring: Tier-0 Assets & Privileged Accounts',
          subtitleAr: 'تقييم خطورة التنبيه بناءً على أصول وحسابات المؤسسة',
          icon: ShieldCheck,
          category: 'Triage Queue',
        },
        {
          id: 'correlation',
          titleEn: '5. Multi-Stage Attack Correlation',
          titleAr: '5. ربط التنبيهات وسلاسل الهجوم',
          subtitleEn: 'Connect isolated alerts across identity, endpoint & apps',
          subtitleAr: 'ربط التنبيهات المنفصلة في مسار اختراق متكامل',
          icon: Layers,
          category: 'Attack Graph',
        },
      ],
    },
    {
      clusterNameEn: 'Domain-Specific Telemetry Streams',
      clusterNameAr: 'سجلات النطاقات التخصصية والأنظمة',
      descriptionEn: 'Deep-dive forensic observability into endpoints, network wire, identity, and applications.',
      descriptionAr: 'التحقيق المعمق في سجلات الأجهزة وجدار الحماية ودليل النشاط والتطبيقات.',
      labs: [
        {
          id: 'endpoint_telemetry',
          titleEn: '6. Endpoint EDR & Process Forensics',
          titleAr: '6. سجلات الأجهزة ونقاط النهاية EDR',
          subtitleEn: 'Windows Event 4688, Linux Syslog, and parent-child process trees',
          subtitleAr: 'تتبع شجرة العمليات وتنفيذ الأوامر المشبوهة على الخوادم',
          icon: Server,
          category: 'Host Telemetry',
        },
        {
          id: 'network_telemetry',
          titleEn: '7. Network & Perimeter Telemetry',
          titleAr: '7. سجلات الشبكة والجدار الناري',
          subtitleEn: 'Firewall ACL drops, port probes, and IP tuple tracking',
          subtitleAr: 'رصد حزم الاتصال الممنوعة وفحص المنافذ في جدار الحماية',
          icon: Shield,
          category: 'Wire Telemetry',
        },
        {
          id: 'identity_telemetry',
          titleEn: '8. Identity & Active Directory Telemetry',
          titleAr: '8. سجلات الهوية و Active Directory',
          subtitleEn: 'Kerberos AS/TGS requests, Domain Admins group changes',
          subtitleAr: 'مراقبة تذاكر Kerberos وتعديلات المجموعات الإدارية',
          icon: Key,
          category: 'Identity Logs',
        },
        {
          id: 'app_telemetry',
          titleEn: '9. Application & API Telemetry',
          titleAr: '9. سجلات أمن التطبيقات وبوابات API',
          subtitleEn: 'BOLA/IDOR denials, rate limits, and SQLi telemetry',
          subtitleAr: 'سجلات انتهاك تفويض الكائنات وتقييد المعدل في تطبيقات الويب',
          icon: Radio,
          category: 'AppSec Logs',
        },
      ],
    },
    {
      clusterNameEn: 'Investigation, Containment & Tuning',
      clusterNameAr: 'التحقيق الجنائي والاحتواء وهندسة الكشف',
      descriptionEn: 'Threat hunting, chronological timelines, proportional containment, and metric tuning.',
      descriptionAr: 'صيد التهديدات الاستباقي وبناء الخط الزمني وقرارات العزل المتناسبة.',
      labs: [
        {
          id: 'threat_hunting',
          titleEn: '10. Proactive Threat Hunting',
          titleAr: '10. صيد التهديدات الاستباقي',
          subtitleEn: 'Hypothesis formulation and safe structured query execution',
          subtitleAr: 'صياغة فرضيات التهديد والاستعلام الاستباقي عن السلوكيات المشبوهة',
          icon: Compass,
          category: 'Hunting Deck',
        },
        {
          id: 'timeline',
          titleEn: '11. Chronological Incident Timeline',
          titleAr: '11. الخط الزمني للحادثة الأمنية',
          subtitleEn: 'Reconstruct end-to-end multi-stage attack chronologies',
          subtitleAr: 'إعادة بناء تسلسل أحداث الهجوم زمنياً بدقة متناهية',
          icon: Clock,
          category: 'Timeline Engine',
        },
        {
          id: 'containment',
          titleEn: '12. Containment Decisions & Business Impact',
          titleAr: '12. قرارات الاحتواء والتأثير التشغيلي',
          subtitleEn: 'Proportional defense: Stop threat without business outage',
          subtitleAr: 'إجراءات العزل المتناسبة: إيقاف التهديد مع الحفاظ على خدمات الشركة',
          icon: ShieldCheck,
          category: 'IR Playbook',
        },
        {
          id: 'detection_engineering',
          titleEn: '13. Detection Engineering & Tuning',
          titleAr: '13. هندسة الكشف وضبط الدقة والاستدعاء',
          subtitleEn: 'Measure Precision, Recall, True Positives & suppress noise',
          subtitleAr: 'قياس نسب الدقة والاستدعاء والإنذارات الكاذبة للقواعد',
          icon: Sliders,
          category: 'Rule Tuning',
        },
      ],
    },
  ];

  const pipelineStages = [
    'Raw Telemetry',
    'Normalization',
    'Enrichment',
    'SIEM Index',
    'Detection Rules',
    'Alerts',
    'Correlation',
    'Investigation',
    'Timeline',
    'Containment',
    'Detection Tuning',
  ];

  return (
    <div className="flex-1 overflow-y-auto p-6 zorg-canvas text-[var(--zorg-text-primary)] select-none">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Hero Command Center Header */}
        <div className="rounded-2xl bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] p-6 md:p-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                {isAr
                  ? 'العالم ٢٤ · النطاق F (العمليات الأمنية SOC & SIEM) · ZORG'
                  : 'World 24 · Domain F (SOC & Detection Engineering) · ZORG'}
              </div>
              <h1 className="text-2xl lg:text-3xl font-black text-[var(--zorg-text-primary)] tracking-tight">
                {isAr ? 'منظومة الدفاع السيبراني الشاملة وهندسة الكشف' : 'SOC, SIEM & Detection Engineering Command Center'}
              </h1>
              <p className="text-sm text-[var(--zorg-text-secondary)] leading-relaxed">
                {isAr
                  ? 'استوعب ملايين السجلات من الشبكة وويندوز ولينكس ودليل النشاط وتطبيقات الويب، واضبط قواعد الاكتشاف الحتمية، وحقق في الهجمات المعقدة مع الحفاظ التام على استمرارية الأعمال.'
                  : 'The unified defensive nerve center: ingest cross-world telemetry, normalize into a common schema, correlate multi-stage attacks, execute proportional containment, and tune detection precision.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectLab('challenge')}
              className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'بدء التحدي الشامل (Nexora Incident)' : 'Launch SOC Master Challenge'}</span>
              <ArrowIcon className="w-4 h-4 shrink-0" />
            </button>
          </div>

          {/* Global Defensive Telemetry Pipeline Bar */}
          <div className="mt-6 pt-5 border-t border-[var(--zorg-border-subtle)]">
            <div className="text-xs font-mono font-semibold text-[var(--zorg-text-muted)] mb-2.5">
              {isAr ? 'مسار العمليات الدفاعية الموحد' : 'Defensive Telemetry to Containment Lifecycle'}
            </div>
            <div className="flex items-center gap-2 overflow-x-auto py-1 text-xs font-mono" dir="ltr">
              {pipelineStages.map((stage, i, arr) => (
                <React.Fragment key={stage}>
                  <span className="px-2.5 py-1 rounded-md border border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] text-[var(--zorg-text-primary)] font-semibold whitespace-nowrap">
                    {stage}
                  </span>
                  {i < arr.length - 1 && (
                    <span className="text-[var(--zorg-text-muted)] font-bold" aria-hidden="true">→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        {/* Lab Clusters Grid */}
        <div className="space-y-8">
          {labClusters.map((cluster) => (
            <div key={cluster.clusterNameEn} className="space-y-4">
              <div className="pb-2 border-b border-[var(--zorg-border-subtle)]">
                <h2 className="text-base font-bold text-[var(--zorg-text-primary)]">
                  {isAr ? cluster.clusterNameAr : cluster.clusterNameEn}
                </h2>
                <p className="text-xs text-[var(--zorg-text-muted)] mt-0.5">
                  {isAr ? cluster.descriptionAr : cluster.descriptionEn}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {cluster.labs.map((lab) => {
                  const Icon = lab.icon;
                  return (
                    <button
                      type="button"
                      key={lab.id}
                      onClick={() => onSelectLab(lab.id)}
                      className="group text-start p-5 rounded-xl zorg-card border-[var(--zorg-border-subtle)] hover:border-indigo-500/40 transition-colors flex flex-col justify-between space-y-4 cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-3 w-full">
                        <div className="p-2.5 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] text-indigo-600 dark:text-indigo-400">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-mono font-semibold text-[var(--zorg-text-muted)]">
                          {lab.category}
                        </span>
                      </div>

                      <div className="space-y-1.5 flex-1">
                        <h3 className="font-bold text-sm text-[var(--zorg-text-primary)] group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">
                          {isAr ? lab.titleAr : lab.titleEn}
                        </h3>
                        <p className="text-xs text-[var(--zorg-text-secondary)] leading-relaxed line-clamp-2">
                          {isAr ? lab.subtitleAr : lab.subtitleEn}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[var(--zorg-border-subtle)] flex items-center justify-between text-xs font-semibold text-[var(--zorg-text-muted)] group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                        <span>{isAr ? 'فتح المختبر' : 'Launch Lab'}</span>
                        <ArrowIcon className="w-3.5 h-3.5 shrink-0" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

