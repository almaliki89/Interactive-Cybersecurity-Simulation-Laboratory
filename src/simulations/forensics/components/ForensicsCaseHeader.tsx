import React from 'react';
import { useSimulationStore } from '../../../stores/simulationStore';
import { useForensicsStore } from '../../../stores/forensicsStore';
import { createDefaultForensicsCase } from '../logic/evidence';
import { 
  FileSearch, 
  ShieldAlert, 
  Clock, 
  Database, 
  ShieldCheck, 
  Link as LinkIcon 
} from 'lucide-react';

export const ForensicsCaseHeader: React.FC = () => {
  const language = useSimulationStore((s) => s.language);
  const isAr = language === 'ar';
  const virtualTime = useSimulationStore((s) => s.virtualTime);
  const deepLink = useForensicsStore((s) => s.deepLinkContext);
  const evidence = useForensicsStore((s) => s.evidence);
  const forensicsCase = useForensicsStore((s) => s.caseDetails);

  const hasIntegrityMismatch = evidence.some(ev => ev.integrityStatus === 'MISMATCH');
  const allVerified = evidence.length > 0 && evidence.every(ev => ev.integrityStatus === 'VERIFIED');

  return (
    <div className="h-12 border-b border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-surface)] px-4 flex items-center justify-between shrink-0 z-20 transition-colors duration-200">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-cyan-500 dark:text-cyan-400">
          <FileSearch className="w-5 h-5" />
          <div className="flex flex-col">
            <span className="text-[11px] font-bold text-[var(--zorg-text-primary)] leading-tight" dir="ltr">
              {forensicsCase.id}
            </span>
            <span className="text-[10px] font-mono text-[var(--zorg-text-muted)]">
              {isAr ? 'قضية جنائية نشطة' : 'Active Forensic Case'}
            </span>
          </div>
        </div>

        <div className="h-7 w-px bg-[var(--zorg-border-subtle)] mx-2 hidden sm:block" />

        <div className="hidden md:flex items-center gap-4">
          <HeaderStat
            label={isAr ? 'الحالة' : 'Status'}
            value={forensicsCase.status}
            color="text-amber-500 dark:text-amber-400"
          />
          <HeaderStat
            label={isAr ? 'المصدر' : 'Source'}
            value={forensicsCase.sourceIncidentId}
          />
          <HeaderStat
            label={isAr ? 'الأدلة' : 'Evidence'}
            value={evidence.length.toString()}
          />
          <HeaderStat
            label={isAr ? 'السلامة' : 'Integrity'}
            value={hasIntegrityMismatch ? (isAr ? 'تباين' : 'MISMATCH') : allVerified ? (isAr ? 'سليم' : 'VERIFIED') : (isAr ? 'معلق' : 'PENDING')}
            color={hasIntegrityMismatch ? 'text-rose-500 dark:text-rose-400' : allVerified ? 'text-emerald-500 dark:text-emerald-400' : 'text-amber-500 dark:text-amber-400'}
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        {deepLink && (
          <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 dark:text-indigo-400">
            <LinkIcon className="w-3 h-3" />
            <span className="text-[10px] font-semibold">
              {isAr ? 'ارتباط SOC نشط' : 'SOC Linked'}
            </span>
            <span className="text-[10px] font-mono opacity-75" dir="ltr">[{deepLink.alertId}]</span>
          </div>
        )}

        <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] text-[11px] font-mono text-[var(--zorg-text-muted)]">
          <Clock className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400" />
          <span className="hidden sm:inline">{isAr ? 'وقت المحاكاة:' : 'Sim Time:'}</span>
          <span className="text-[var(--zorg-text-primary)] font-bold tabular-nums" dir="ltr">{(virtualTime / 1000).toFixed(2)}s</span>
        </div>
      </div>
    </div>
  );
};

const HeaderStat: React.FC<{ label: string; value: string; color?: string }> = ({ label, value, color = 'text-[var(--zorg-text-secondary)]' }) => (
  <div className="flex flex-col">
    <span className="text-[10px] font-mono text-[var(--zorg-text-muted)]">{label}</span>
    <span className={`text-[11px] font-bold ${color}`}>{value}</span>
  </div>
);
