import React from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import {
  FileSearch,
  ShieldAlert,
  HardDrive,
  Cpu,
  FileText,
  Activity,
  History,
  Target,
  ShieldCheck,
  RotateCcw,
  BookOpen,
  Award,
  Globe,
  Terminal,
  Search,
  Camera,
} from 'lucide-react';

interface LabNode {
  id: string;
  titleEn: string;
  titleAr: string;
  cluster: string;
  icon: React.ElementType;
}

const FORENSICS_LABS: LabNode[] = [
  { id: 'intake', titleEn: 'Incident Intake', titleAr: 'استلام الحادثة وتحديد النطاق', cluster: 'Intake', icon: ShieldAlert },
  { id: 'preservation', titleEn: 'Evidence Preservation', titleAr: 'حفظ الأدلة والتطايرية', cluster: 'Preservation', icon: FileSearch },
  { id: 'custody', titleEn: 'Chain of Custody', titleAr: 'تسلسل الحضانة والملكية', cluster: 'Custody', icon: FileText },
  { id: 'disk', titleEn: 'Disk Forensics', titleAr: 'التحقيق في الأقراص والملفات', cluster: 'Acquisition', icon: HardDrive },
  { id: 'memory', titleEn: 'Memory Forensics', titleAr: 'تحليل الذاكرة العشوائية RAM', cluster: 'Acquisition', icon: Cpu },
  { id: 'windows', titleEn: 'Windows Artifacts', titleAr: 'أدلة نظام ويندوز والسجلات', cluster: 'Artifacts', icon: Activity },
  { id: 'linux', titleEn: 'Linux Artifacts', titleAr: 'أدلة نظام لينكس و PAM', cluster: 'Artifacts', icon: Terminal },
  { id: 'logs', titleEn: 'Log Forensics', titleAr: 'دمج وتحليل السجلات المتقاطعة', cluster: 'Artifacts', icon: Search },
  { id: 'browser', titleEn: 'Browser Artifacts', titleAr: 'أدلة المتصفح والتنزيلات', cluster: 'Artifacts', icon: Globe },
  { id: 'network', titleEn: 'Network Evidence', titleAr: 'الأدلة الشبكية وحركة المرور', cluster: 'Artifacts', icon: Activity },
  { id: 'timeline', titleEn: 'Timeline Reconstruction', titleAr: 'إعادة بناء الخط الزمني للحادثة', cluster: 'Analysis', icon: History },
  { id: 'rootcause', titleEn: 'Root Cause Analysis', titleAr: 'تحليل السبب الجذر والتتبع', cluster: 'Analysis', icon: Target },
  { id: 'deepfake', titleEn: 'AI & Deepfake Forensics', titleAr: 'التحليل الجنائي للذكاء الاصطناعي', cluster: 'Analysis', icon: Camera },
  { id: 'containment', titleEn: 'Containment & Eradication', titleAr: 'الاحتواء المتناسب واستئصال التهديد', cluster: 'Response', icon: ShieldCheck },
  { id: 'recovery', titleEn: 'Recovery Validation', titleAr: 'التحقق من التعافي والتسجيل الأمني', cluster: 'Response', icon: RotateCcw },
  { id: 'lessons', titleEn: 'Post-Incident Review', titleAr: 'مراجعة ما بعد الحادثة والدروس', cluster: 'Review', icon: BookOpen },
  { id: 'master', titleEn: 'Forensics Master Challenge', titleAr: 'التحدي الشامل للتحقيق الجنائي', cluster: 'Mastery', icon: Award },
];

export const ForensicsWorldMap: React.FC<{ onSelectLab: (labId: string) => void }> = ({ onSelectLab }) => {
  const language = useSimulationStore((s) => s.language);
  const isAr = language === 'ar';

  return (
    <div className="flex-1 p-5 sm:p-6 zorg-canvas flex flex-col gap-5 overflow-y-auto select-none">
      <div className="flex flex-col gap-1 border-b border-[var(--zorg-border-subtle)] pb-4">
        <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400 text-xs font-semibold">
          <FileSearch className="w-4 h-4 shrink-0" />
          <span>{isAr ? 'مختبر التحقيق الجنائي والاستجابة للحوادث' : 'Incident Response & Digital Forensics Lab'}</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--zorg-text-primary)]">
          {isAr ? 'خريطة التحقيق الجنائي الرقمي وسلسلة التعلم الجوهري' : 'Digital Forensics World Map & Primary Learning Chain'}
        </h1>
        <p className="text-xs text-[var(--zorg-text-secondary)] max-w-3xl leading-relaxed">
          {isAr
            ? 'مسار متكامل يبدأ من استقبال حادثة SOC، مروراً بحفظ الأدلة والتطايرية، التحقيق بالذاكرة والقرص والسجلات، بناء الخط الزمني، تحديد السبب الجذر، وحتى التعافي وتطبيق الدروس المستفادة.'
            : 'A comprehensive, evidence-grounded investigation pipeline from SOC incident triage to volatile RAM preservation, disk/log forensics, timeline reconstruction, root cause analysis, containment, and recovery.'}
        </p>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3.5">
        {FORENSICS_LABS.map((lab) => {
          const Icon = lab.icon;
          return (
            <div
              key={lab.id}
              onClick={() => onSelectLab(lab.id)}
              className="p-4 rounded-xl zorg-card hover:border-cyan-500/50 cursor-pointer transition-colors flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/25 text-cyan-600 dark:text-cyan-400 transition-colors">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[11px] text-[var(--zorg-text-muted)] font-mono truncate">
                  {lab.cluster}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-[var(--zorg-text-primary)] group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors mb-1">
                  {isAr ? lab.titleAr : lab.titleEn}
                </h3>
                <p className="text-[11px] text-[var(--zorg-text-secondary)] leading-relaxed">
                  {isAr ? `تطوير مهارات ${lab.titleAr}` : `Explore ${lab.titleEn} mechanics and evidence`}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
