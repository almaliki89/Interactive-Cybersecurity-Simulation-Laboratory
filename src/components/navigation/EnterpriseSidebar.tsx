import React, { useState, useEffect, useRef } from 'react';
import { useSimulationStore, SimulationId } from '../../stores/simulationStore';
import {
  Shield,
  Compass,
  Globe,
  Sparkles,
  Workflow,
  BookOpen,
  Activity,
  Layers,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Terminal,
  Lock,
  Key,
  Cloud,
  Boxes,
  Crosshair,
  Server,
  Award,
  X,
  Download,
  Upload,
  BarChart3,
} from 'lucide-react';
import { CURRICULUM_LESSONS } from '../../data/curriculumData';

interface NavItem {
  id: SimulationId;
  labelAr: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
  isSpecial?: boolean;
  badge?: string;
}

interface NavGroup {
  titleAr: string;
  titleEn: string;
  items: NavItem[];
}

interface EnterpriseSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const EnterpriseSidebar: React.FC<EnterpriseSidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const language = useSimulationStore((s) => s.language);
  const activeSimulationId = useSimulationStore((s) => s.activeSimulationId);
  const setActiveSimulation = useSimulationStore((s) => s.setActiveSimulation);
  const completedLessons = useSimulationStore((s) => s.completedLessons) || [];
  const completedChallenges = useSimulationStore((s) => s.completedChallenges) || [];
  const exportProgressSnapshot = useSimulationStore((s) => s.exportProgressSnapshot);
  const importProgressSnapshot = useSimulationStore((s) => s.importProgressSnapshot);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupFeedback, setBackupFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    command: true,
    curriculum: true,
    operations: false,
  });

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isAr = language === 'ar';
  const totalLessons = Object.keys(CURRICULUM_LESSONS).length || 1;
  const progressPercent = Math.min(100, Math.round((completedLessons.length / totalLessons) * 100));

  const navGroups: { key: string; group: NavGroup }[] = [
    {
      key: 'command',
      group: {
        titleAr: 'مركز القيادة والعمليات',
        titleEn: 'Command Deck',
        items: [
          {
            id: 'landing',
            labelAr: 'الرئيسية والشبكة الحية',
            labelEn: 'Overview & Digital Mesh',
            icon: Activity,
          },
          {
            id: 'range',
            labelAr: 'الميدان السيبراني الشامل (World 60)',
            labelEn: 'Enterprise Cyber Range',
            icon: Compass,
          },
          {
            id: 'explorer',
            labelAr: 'مستكشف العوالم الـ 60',
            labelEn: '60 Cyber Worlds',
            icon: Globe,
          },
        ],
      },
    },
    {
      key: 'curriculum',
      group: {
        titleAr: 'المنهج والمسارات المهنية',
        titleEn: 'Academy & Curriculum',
        items: [
          {
            id: 'lesson',
            labelAr: 'ابدأ هنا (المبتدئون)',
            labelEn: 'Start Here (Beginner)',
            icon: Sparkles,
            isSpecial: true,
            badge: `${progressPercent}%`,
          },
          {
            id: 'paths',
            labelAr: 'المسارات المهنية والتخصص',
            labelEn: 'Career Learning Paths',
            icon: Workflow,
          },
          {
            id: 'knowledge',
            labelAr: 'شبكة المعرفة السيبرانية',
            labelEn: 'Knowledge Graph',
            icon: Layers,
          },
          {
            id: 'glossary',
            labelAr: 'معجم المصطلحات التقنية',
            labelEn: 'Technical Glossary',
            icon: BookOpen,
          },
          {
            id: 'reports',
            labelAr: 'تقارير التقدم والتحليلات',
            labelEn: 'Reports & Analytics',
            icon: BarChart3,
          },
        ],
      },
    },
    {
      key: 'operations',
      group: {
        titleAr: 'المختبرات والسيناريوهات الحية',
        titleEn: 'Simulation Laboratories',
        items: [
          {
            id: 'firewall',
            labelAr: 'جدار الحماية وقواعد ACL',
            labelEn: 'Perimeter Firewall & ACL',
            icon: Shield,
          },
          {
            id: 'soc',
            labelAr: 'مركز العمليات SOC وهندسة الكشف',
            labelEn: 'SOC Operations & Detection',
            icon: Terminal,
          },
          {
            id: 'threat_hunting',
            labelAr: 'صيد التهديدات والاستخبارات',
            labelEn: 'Threat Hunting & Intel',
            icon: Crosshair,
          },
          {
            id: 'forensics',
            labelAr: 'التحقيق الجنائي الرقمي والأدلة',
            labelEn: 'Digital Forensics & Evidence',
            icon: Shield,
          },
          {
            id: 'devsecops',
            labelAr: 'أمن سلاسل التوريد والـ DevSecOps',
            labelEn: 'DevSecOps & Supply Chain',
            icon: Workflow,
          },
          {
            id: 'active_directory',
            labelAr: 'Active Directory ومصادقة Kerberos',
            labelEn: 'Active Directory & Kerberos',
            icon: Key,
          },
          {
            id: 'cloud',
            labelAr: 'أمن الحوسبة السحابية (Nexora Cloud)',
            labelEn: 'Cloud Security Systems',
            icon: Cloud,
          },
          {
            id: 'containers',
            labelAr: 'أمن الحاويات وكوبرنيتيس',
            labelEn: 'Kubernetes & Container Security',
            icon: Boxes,
          },
          {
            id: 'crypto',
            labelAr: 'تشفير البيانات وقناة TLS 1.3',
            labelEn: 'Cryptography & TLS 1.3',
            icon: Lock,
          },
          {
            id: 'zero_trust',
            labelAr: 'محرك انعدام الثقة (Zero Trust)',
            labelEn: 'Zero Trust Architecture',
            icon: Server,
          },
        ],
      },
    },
  ];

  useEffect(() => {
    const matchedGroup = navGroups.find(({ group }) =>
      group.items.some((item) => item.id === activeSimulationId)
    );
    if (matchedGroup) {
      setExpandedGroups((prev) =>
        prev[matchedGroup.key] ? prev : { ...prev, [matchedGroup.key]: true }
      );
    }
  }, [activeSimulationId]);

  const handleSelectNav = (id: SimulationId) => {
    setActiveSimulation(id);
    onCloseMobile();
  };

  const handleExportProgress = () => {
    try {
      const json = exportProgressSnapshot();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `zorg-progress-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      setBackupFeedback({
        type: 'success',
        message: isAr ? 'تم تصدير نسخة التقدم بنجاح' : 'Progress backup exported',
      });
    } catch {
      setBackupFeedback({
        type: 'error',
        message: isAr ? 'تعذر تصدير النسخة الاحتياطية' : 'Failed to export backup',
      });
    }
  };

  const handleImportFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const rawText = await file.text();
      const result = importProgressSnapshot(rawText);
      if (result.ok) {
        setBackupFeedback({
          type: 'success',
          message: isAr
            ? `تمت الاستعادة (${result.restoredLessons} دروس · ${result.restoredChallenges} تحديات)`
            : `Restored (${result.restoredLessons} lessons · ${result.restoredChallenges} labs)`,
        });
      } else {
        setBackupFeedback({
          type: 'error',
          message: isAr ? 'ملف النسخة غير صالح أو تالف' : 'Invalid or corrupted backup JSON',
        });
      }
    } catch {
      setBackupFeedback({
        type: 'error',
        message: isAr ? 'تعذر قراءة الملف المحدد' : 'Could not read selected file',
      });
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[var(--zorg-bg-surface)] border-e border-[var(--zorg-border-subtle)] text-[var(--zorg-text-primary)] select-none transition-colors duration-200">
      {/* Brand Header */}
      <div
        className={`h-14 border-b border-[var(--zorg-border-subtle)] flex items-center px-4 ${
          collapsed ? 'justify-center' : 'justify-between'
        }`}
      >
        <button
          onClick={() => handleSelectNav('landing')}
          className="flex items-center gap-3 group text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg p-1 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-sm shrink-0">
            <Shield className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-base font-black tracking-tight text-[var(--zorg-text-primary)] leading-none whitespace-nowrap">
                ZORG
              </span>
              <span className="text-[10px] font-mono text-[var(--zorg-text-muted)] leading-none mt-1 truncate">
                {isAr ? 'مختبر الأمن السيبراني' : 'Cyber Simulation Lab'}
              </span>
            </div>
          )}
        </button>

        {/* Mobile close button */}
        <button
          onClick={onCloseMobile}
          className="md:hidden p-1.5 rounded-lg text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)] hover:bg-[var(--zorg-bg-elevated)]"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav List */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4 custom-scrollbar">
        {navGroups.map(({ key, group }) => {
          const isGroupExpanded = expandedGroups[key] ?? true;

          return (
            <div key={key} className="space-y-1">
              {!collapsed && (
                <button
                  onClick={() => toggleGroup(key)}
                  aria-expanded={isGroupExpanded}
                  className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-semibold text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)] transition-colors cursor-pointer"
                >
                  <span className="truncate">{isAr ? group.titleAr : group.titleEn}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[var(--zorg-text-muted)] transition-transform duration-200 shrink-0 ${
                      isGroupExpanded ? '' : '-rotate-90 rtl:rotate-90'
                    }`}
                  />
                </button>
              )}

              {(isGroupExpanded || collapsed) && (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const isActive = activeSimulationId === item.id;
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelectNav(item.id)}
                        title={collapsed ? (isAr ? item.labelAr : item.labelEn) : undefined}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors group relative text-start cursor-pointer ${
                          isActive
                            ? 'bg-cyan-500/12 text-cyan-600 dark:text-cyan-300 font-semibold border border-cyan-500/25'
                            : item.isSpecial
                            ? 'text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/10'
                            : 'text-[var(--zorg-text-secondary)] hover:text-[var(--zorg-text-primary)] hover:bg-[var(--zorg-bg-elevated)] border border-transparent'
                        } ${collapsed ? 'justify-center px-0 h-10' : ''}`}
                      >
                        <div
                          className={`w-4 h-4 flex items-center justify-center shrink-0 transition-colors ${
                            isActive
                              ? 'text-cyan-500 dark:text-cyan-400'
                              : item.isSpecial
                              ? 'text-emerald-500 dark:text-emerald-400'
                              : 'text-[var(--zorg-text-muted)] group-hover:text-[var(--zorg-text-primary)]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>

                        {!collapsed && (
                          <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
                            <span className="truncate leading-tight">
                              {isAr ? item.labelAr : item.labelEn}
                            </span>
                            {item.badge && (
                              <span className="text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
                                {item.badge}
                              </span>
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer / Progress Summary */}
      <div className="p-3 border-t border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-surface)]">
        {!collapsed ? (
          <div className="p-3 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--zorg-text-primary)]">
              <span className="flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400" />
                <span>{isAr ? 'التقدم في المنهج' : 'Academy Progress'}</span>
              </span>
              <span className="font-mono text-cyan-600 dark:text-cyan-400 font-bold tabular-nums">
                {progressPercent}%
              </span>
            </div>

            <div className="h-1.5 w-full bg-[var(--zorg-bg-canvas)] rounded-full overflow-hidden border border-[var(--zorg-border-subtle)]">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${Math.max(4, progressPercent)}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--zorg-text-muted)] tabular-nums">
              <span>
                {completedLessons.length}/{totalLessons} {isAr ? 'درساً' : 'Lessons'}
              </span>
              <span>
                {completedChallenges.length} {isAr ? 'تحدياً' : 'Labs'}
              </span>
            </div>

            <div className="pt-2 border-t border-[var(--zorg-border-subtle)] flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleExportProgress}
                data-testid="export-progress-btn"
                className="flex-1 h-7 px-2 rounded-md border border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-surface)] hover:border-cyan-500/40 text-[11px] font-medium text-[var(--zorg-text-secondary)] hover:text-[var(--zorg-text-primary)] flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
                title={isAr ? 'تصدير التقدم كملف JSON' : 'Export progress as JSON'}
              >
                <Download className="w-3 h-3 shrink-0" />
                <span>{isAr ? 'تصدير' : 'Export'}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                data-testid="import-progress-btn"
                className="flex-1 h-7 px-2 rounded-md border border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-surface)] hover:border-cyan-500/40 text-[11px] font-medium text-[var(--zorg-text-secondary)] hover:text-[var(--zorg-text-primary)] flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
                title={isAr ? 'استيراد ملف التقدم JSON' : 'Import progress JSON'}
              >
                <Upload className="w-3 h-3 shrink-0" />
                <span>{isAr ? 'استيراد' : 'Import'}</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFileChange}
                data-testid="import-progress-input"
                className="hidden"
                aria-label={isAr ? 'استيراد ملف النسخة الاحتياطية' : 'Import progress backup file'}
              />
            </div>

            {backupFeedback && (
              <div
                data-testid="backup-feedback-banner"
                role="status"
                className={`text-[11px] px-2 py-1 rounded border leading-snug ${
                  backupFeedback.type === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-300'
                }`}
              >
                {backupFeedback.message}
              </div>
            )}
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-8 h-8 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] flex items-center justify-center text-cyan-500 dark:text-cyan-400 text-[10px] font-mono font-bold tabular-nums">
              {progressPercent}%
            </div>
          </div>
        )}

        {/* Sidebar Collapse Toggle Button (Desktop only) */}
        <button
          onClick={onToggleCollapse}
          className="hidden md:flex w-full items-center justify-center gap-2 mt-2 py-1.5 text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)] text-xs font-medium rounded-lg hover:bg-[var(--zorg-bg-elevated)] transition-colors cursor-pointer"
          title={collapsed ? (isAr ? 'توسيع القائمة' : 'Expand Sidebar') : (isAr ? 'تصغير القائمة' : 'Collapse Sidebar')}
        >
          {collapsed ? (
            isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              {isAr ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
              <span>{isAr ? 'تصغير القائمة' : 'Collapse Sidebar'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden md:block h-screen overflow-hidden shrink-0 transition-all duration-200 z-30 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10 animate-in slide-in-from-start duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
