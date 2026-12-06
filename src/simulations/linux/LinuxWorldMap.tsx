import React from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import {
  FolderTree,
  Users,
  Shield,
  Lock,
  Cpu,
  Server,
  Terminal,
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';

interface ClusterNode {
  id: string;
  nameEn: string;
  nameAr: string;
  taglineEn: string;
  taglineAr: string;
  icon: React.ElementType;
  accentClass: string;
  conceptsEn: string[];
  conceptsAr: string[];
}

interface LinuxWorldMapProps {
  onSelectLab: (labId: string) => void;
}

export const LinuxWorldMap: React.FC<LinuxWorldMapProps> = ({ onSelectLab }) => {
  const language = useSimulationStore((s) => s.language);
  const isAr = language === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const clusters: ClusterNode[] = [
    {
      id: 'users',
      nameEn: 'Users & Groups',
      nameAr: 'المستخدمون والمجموعات',
      taglineEn: 'Identity propagation, primary vs supplementary groups, and UID/GID boundaries',
      taglineAr: 'هيكلية الهوية، المجموعات الأساسية والتكميلية، وحدود UID/GID',
      icon: Users,
      accentClass: 'text-cyan-600 dark:text-cyan-400',
      conceptsEn: ['UID 0 (root)', 'Primary GID', 'Supplementary Groups', 'Effective Groups'],
      conceptsAr: ['المستخدم الجذر UID 0', 'المجموعة الأساسية', 'المجموعات التكميلية', 'المجموعات الفعلية'],
    },
    {
      id: 'fs',
      nameEn: 'Filesystem Explorer',
      nameAr: 'مستكشف نظام الملفات',
      taglineEn: 'Linux directory standard (FHS), inode metadata, and sensitive system assets',
      taglineAr: 'معيار التسلسل الهرمي (FHS)، بيانات Inode، ومسارات النظام الحساسة',
      icon: FolderTree,
      accentClass: 'text-amber-600 dark:text-amber-400',
      conceptsEn: ['/etc (Config)', '/var/log (Logs)', '/proc (Kernel VFS)', '/home (User Data)'],
      conceptsAr: ['/etc (الإعدادات)', '/var/log (السجلات)', '/proc (نواة النظام)', '/home (بيانات المستخدمين)'],
    },
    {
      id: 'permissions',
      nameEn: 'POSIX Permissions Lab',
      nameAr: 'مختبر أذونات POSIX (DAC)',
      taglineEn: 'Discretionary Access Control: Owner, Group, Other with octal & symbolic chmod',
      taglineAr: 'التحكم بالوصول التقديري: المالك، المجموعة، الآخرون والصيغ الثمانية والرمزية',
      icon: Shield,
      accentClass: 'text-emerald-600 dark:text-emerald-400',
      conceptsEn: ['rwx (4-2-1)', 'chmod 600 vs 644', 'EACCES Denial', 'CAP_DAC_OVERRIDE'],
      conceptsAr: ['صيغة rwx (4-2-1)', 'أوضاع chmod 600 و 644', 'إنفاذ رفض الوصول EACCES', 'تجاوز الجذر CAP_DAC_OVERRIDE'],
    },
    {
      id: 'sudo',
      nameEn: 'Sudo Policy Lab',
      nameAr: 'مختبر سياسات Sudo',
      taglineEn: 'Administrative privilege escalation, /etc/sudoers rules, and defensive policy audit',
      taglineAr: 'تصعيد الصلاحيات الإدارية، قواعد /etc/sudoers، وتدقيق السياسات الدفاعية',
      icon: Lock,
      accentClass: 'text-rose-600 dark:text-rose-400',
      conceptsEn: ['%wheel Group', 'NOPASSWD Risk', 'Command Whitelisting', 'Least Privilege'],
      conceptsAr: ['مجموعة الإدارة %wheel', 'مخاطر NOPASSWD', 'القوائم البيضاء للأوامر', 'الحد الأدنى من الصلاحيات'],
    },
    {
      id: 'processes',
      nameEn: 'Process Tree Lab',
      nameAr: 'شجرة العمليات ونظام التشغيل',
      taglineEn: 'PID/PPID hierarchy, init (systemd), child reaping, and execution states',
      taglineAr: 'تسلسل PID/PPID الهرمي، نظام البدء systemd، والتحكم بالعمليات التابعة',
      icon: Cpu,
      accentClass: 'text-violet-600 dark:text-violet-400',
      conceptsEn: ['systemd (PID 1)', 'Parent/Child Linkage', 'kill & SIGTERM', 'Resource Owner'],
      conceptsAr: ['نظام systemd (PID 1)', 'ارتباط الأب والابن', 'إشارات الإيقاف kill', 'مالك العملية'],
    },
    {
      id: 'services',
      nameEn: 'Service Exposure Lab',
      nameAr: 'كشف الخدمات ومنافذ الشبكة',
      taglineEn: 'Service daemons binding to sockets: Service -> Process -> Port -> Firewall',
      taglineAr: 'ارتباط الخدمات بالمنافذ: الخدمة -> العملية -> المنفذ -> جدار الحماية',
      icon: Server,
      accentClass: 'text-blue-600 dark:text-blue-400',
      conceptsEn: ['Port Binding', 'Attack Surface', 'Firewall Ingress', 'Daemon Lifecycle'],
      conceptsAr: ['ربط المنافذ (Socket Binding)', 'تقليص سطح الهجوم', 'جدار الحماية والترشيح', 'دورة حياة الخدمات'],
    },
    {
      id: 'logs',
      nameEn: 'Linux Log Lab',
      nameAr: 'مختبر سجلات النظام والأمان',
      taglineEn: 'Security telemetry, auditd events, kernel audit records, and causal event trails',
      taglineAr: 'المراقبة الأمنية، سجلات التدقيق auditd، وأثر الأحداث السببية',
      icon: Terminal,
      accentClass: 'text-teal-600 dark:text-teal-400',
      conceptsEn: ['Deterministic Virtual Time', 'Audit Trails', 'Kernel VFS Logs', 'Authentication Events'],
      conceptsAr: ['الزمن الافتراضي الحتمي', 'سجلات التدقيق', 'سجلات VFS للنواة', 'أحداث المصادقة'],
    },
    {
      id: 'challenge',
      nameEn: 'Hardening Master Challenge',
      nameAr: 'التحدي الرئيسي: تحصين الخادم',
      taglineEn: 'Real-state compliance audit of WEB-SRV-01: evaluate multi-vector defensive controls',
      taglineAr: 'تدقيق أمني حي لحالة الخادم WEB-SRV-01 وتقييم الضوابط الدفاعية متعددة المحاور',
      icon: ShieldAlert,
      accentClass: 'text-amber-600 dark:text-amber-400',
      conceptsEn: ['Shadow Hardening', 'Sudo Least Privilege', 'Port 5432 Shutdown', 'Home Isolation'],
      conceptsAr: ['تحصين ملف Shadow', 'تقييد Sudo', 'إغلاق منفذ 5432', 'عزل المجلدات الشخصية'],
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-6 zorg-canvas text-[var(--zorg-text-primary)] select-none">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Banner */}
        <div className="bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] p-6 rounded-2xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold font-mono text-cyan-600 dark:text-cyan-400">
                {isAr
                  ? 'العالم ٥ · النطاق B (أمن لينكس والهوية) · ZORG'
                  : 'World 5 · Domain B (Linux Security & Identity) · ZORG'}
              </div>
              <h1 className="text-2xl font-black text-[var(--zorg-text-primary)] tracking-tight">
                {isAr ? 'خارطة المنظومة الأمنية لنظام لينكس' : 'Linux Operating System Architecture Map'}
              </h1>
              <p className="text-xs md:text-sm text-[var(--zorg-text-secondary)] max-w-2xl leading-relaxed">
                {isAr
                  ? 'استكشف العلاقات الحيوية بين المستخدمين، الأذونات، العمليات، الخدمات، وسجلات التدقيق. انقر على أي مختبر لبدء المحاكاة التفاعلية.'
                  : 'Explore living causal links across users, groups, POSIX DAC permissions, files, processes, network ports, and kernel audit logs.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectLab('challenge')}
              className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'تحدي تحصين الخادم' : 'Launch Master Challenge'}</span>
            </button>
          </div>
        </div>

        {/* Relational Flow Visualizer */}
        <div className="bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] p-4 rounded-xl flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 text-xs font-mono text-[var(--zorg-text-secondary)]">
          <span className="text-cyan-600 dark:text-cyan-400 font-bold whitespace-nowrap">{isAr ? 'المستخدم' : 'User'}</span>
          <ArrowIcon className="w-3.5 h-3.5 text-[var(--zorg-text-muted)] shrink-0" />
          <span className="text-cyan-600 dark:text-cyan-400 font-bold whitespace-nowrap">{isAr ? 'المجموعات' : 'Groups'}</span>
          <ArrowIcon className="w-3.5 h-3.5 text-[var(--zorg-text-muted)] shrink-0" />
          <span className="text-emerald-600 dark:text-emerald-400 font-bold whitespace-nowrap">{isAr ? 'الصلاحيات' : 'POSIX DAC'}</span>
          <ArrowIcon className="w-3.5 h-3.5 text-[var(--zorg-text-muted)] shrink-0" />
          <span className="text-amber-600 dark:text-amber-400 font-bold whitespace-nowrap">{isAr ? 'الملفات' : 'Filesystem'}</span>
          <span className="text-[var(--zorg-text-muted)] px-1.5" aria-hidden="true">|</span>
          <span className="text-violet-600 dark:text-violet-400 font-bold whitespace-nowrap">{isAr ? 'العمليات' : 'Process'}</span>
          <ArrowIcon className="w-3.5 h-3.5 text-[var(--zorg-text-muted)] shrink-0" />
          <span className="text-blue-600 dark:text-blue-400 font-bold whitespace-nowrap">{isAr ? 'الخدمة' : 'Service'}</span>
          <ArrowIcon className="w-3.5 h-3.5 text-[var(--zorg-text-muted)] shrink-0" />
          <span className="text-blue-600 dark:text-blue-400 font-bold whitespace-nowrap">{isAr ? 'المنفذ' : 'Port'}</span>
          <span className="text-[var(--zorg-text-muted)] px-1.5" aria-hidden="true">|</span>
          <span className="text-teal-600 dark:text-teal-400 font-bold whitespace-nowrap">{isAr ? 'الأحداث' : 'Events'}</span>
          <ArrowIcon className="w-3.5 h-3.5 text-[var(--zorg-text-muted)] shrink-0" />
          <span className="text-teal-600 dark:text-teal-400 font-bold whitespace-nowrap">{isAr ? 'سجل المراقبة' : 'Audit Logs'}</span>
        </div>

        {/* Clusters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {clusters.map((cluster) => {
            const Icon = cluster.icon;
            const isMaster = cluster.id === 'challenge';
            return (
              <button
                type="button"
                key={cluster.id}
                onClick={() => onSelectLab(cluster.id)}
                className={`text-start rounded-xl p-5 flex flex-col justify-between cursor-pointer transition-colors group border ${
                  isMaster
                    ? 'bg-cyan-500/8 border-cyan-500/40 hover:border-cyan-400'
                    : 'zorg-card border-[var(--zorg-border-subtle)] hover:border-cyan-500/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`p-2.5 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] ${cluster.accentClass}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-mono text-[var(--zorg-text-muted)] uppercase font-semibold">
                      {cluster.id.toUpperCase()}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[var(--zorg-text-primary)] tracking-tight group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors">
                    {isAr ? cluster.nameAr : cluster.nameEn}
                  </h3>
                  <p className="text-xs text-[var(--zorg-text-secondary)] mt-1 leading-relaxed line-clamp-2">
                    {isAr ? cluster.taglineAr : cluster.taglineEn}
                  </p>

                  {/* Concepts list */}
                  <div className="mt-4 space-y-1.5 border-t border-[var(--zorg-border-subtle)] pt-3">
                    {(isAr ? cluster.conceptsAr : cluster.conceptsEn).map((concept, i) => (
                      <div key={i} className="text-[11px] text-[var(--zorg-text-muted)] font-mono break-words">
                        · {concept}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-[var(--zorg-border-subtle)] flex items-center justify-between text-xs font-bold text-[var(--zorg-text-muted)] group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                  <span>{isAr ? 'دخول المختبر' : 'Launch Interactive Lab'}</span>
                  <ArrowIcon className="w-4 h-4 shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

