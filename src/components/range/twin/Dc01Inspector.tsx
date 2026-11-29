/**
 * OMEGA ULTRA REALITY V1.3 — DC01 Domain Controller Inspector UI
 * Active Directory health, KDC statistics, ticket counters, and authentication metrics.
 */

import React from 'react';
import { globalActiveDirectoryEngine } from '../../../engine/reality/identity/ActiveDirectoryEngine';
import { useDigitalTwinStore } from '../../../engine/reality/digitalTwinStore';
import { Building, Shield, Activity, Users, Key, AlertTriangle, CheckCircle2, Database, Server } from 'lucide-react';

interface Dc01InspectorProps {
  language?: 'en' | 'ar';
}

export const Dc01Inspector: React.FC<Dc01InspectorProps> = ({ language = 'en' }) => {
  const isAr = language === 'ar';
  const stats = globalActiveDirectoryEngine.dc.getStats();
  const users = globalActiveDirectoryEngine.store.getAllUsers();
  const groups = globalActiveDirectoryEngine.store.getAllGroups();
  const computers = globalActiveDirectoryEngine.store.getAllComputers();
  const spns = globalActiveDirectoryEngine.spnRegistry.getAllSpns();

  const dcDevice = useDigitalTwinStore((s) => s.devices['DC01']);
  const isDcOnline = dcDevice ? dcDevice.powerStatus === 'ONLINE' : false;

  return (
    <div dir="ltr" data-testid="dc01-inspector" className="p-3 bg-[var(--zorg-bg-surface)] text-[var(--zorg-text-primary)] text-xs space-y-3 font-mono tabular-nums border-t border-[var(--zorg-border-subtle)] text-left">
      {/* Banner */}
      <div className="p-3 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-strong)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Building className="w-5 h-5 text-[var(--zorg-accent-cyan)] shrink-0" />
          <div className="min-w-0">
            <div className="font-bold text-[var(--zorg-text-primary)] text-xs flex flex-wrap items-center gap-1.5">
              <span>DC01.NEXORA.LOCAL</span>
              <span className="text-[10px] text-[var(--zorg-accent-emerald)] font-semibold">
                · PDC EMULATOR
              </span>
            </div>
            <div className="text-[10px] text-[var(--zorg-text-muted)] truncate">
              Active Directory Domain Services | Kerberos KDC | Primary DNS
            </div>
          </div>
        </div>

        <div className="text-right text-[10px] shrink-0">
          {isDcOnline ? (
            <div data-testid="dc01-ad-status" data-state="ONLINE" className="text-[var(--zorg-accent-emerald)] font-bold flex items-center gap-1 justify-end">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isAr ? 'نشط' : 'AD DS ONLINE'}</span>
            </div>
          ) : (
            <div data-testid="dc01-ad-status" data-state="OFFLINE" className="text-[var(--zorg-accent-rose)] font-bold flex items-center gap-1 justify-end">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{isAr ? 'غير متصل' : 'AD DS OFFLINE'}</span>
            </div>
          )}
          <div className="text-[var(--zorg-text-muted)]">Domain Functional Level 2022</div>
        </div>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-2 gap-2 text-[10px]">
        <div className="p-2 rounded bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] space-y-0.5">
          <div className="text-[var(--zorg-text-muted)] flex items-center gap-1">
            <Users className="w-3 h-3 text-[var(--zorg-accent-cyan)]" />
            <span>Identity Directory</span>
          </div>
          <div className="text-[var(--zorg-text-primary)] font-bold text-sm">
            {users.length} <span className="text-[10px] font-normal text-[var(--zorg-text-muted)]">Users</span> | {groups.length} <span className="text-[10px] font-normal text-[var(--zorg-text-muted)]">Groups</span>
          </div>
        </div>

        <div className="p-2 rounded bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] space-y-0.5">
          <div className="text-[var(--zorg-text-muted)] flex items-center gap-1">
            <Server className="w-3 h-3 text-[var(--zorg-accent-emerald)]" />
            <span>Domain Computers</span>
          </div>
          <div className="text-[var(--zorg-text-primary)] font-bold text-sm">
            {computers.length} <span className="text-[10px] font-normal text-[var(--zorg-text-muted)]">Joined Machines</span>
          </div>
        </div>

        <div className="p-2 rounded bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] space-y-0.5">
          <div className="text-[var(--zorg-text-muted)] flex items-center gap-1">
            <Key className="w-3 h-3 text-[var(--zorg-accent-amber)]" />
            <span>Active Tickets (KDC)</span>
          </div>
          <div className="text-[var(--zorg-accent-amber)] font-bold text-sm">{stats.activeTicketCount} Issued</div>
        </div>

        <div className="p-2 rounded bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] space-y-0.5">
          <div className="text-[var(--zorg-text-muted)] flex items-center gap-1">
            <Activity className="w-3 h-3 text-[var(--zorg-accent-rose)]" />
            <span>Failed Auth Attempts</span>
          </div>
          <div className={stats.failedAuthCount > 0 ? 'text-[var(--zorg-accent-rose)] font-bold text-sm' : 'text-[var(--zorg-text-secondary)] font-bold text-sm'}>
            {stats.failedAuthCount} Failed
          </div>
        </div>
      </div>

      {/* Roles & Registered SPNs */}
      <div className="space-y-1.5">
        <div className="text-[10px] text-[var(--zorg-text-muted)] font-bold">Registered Service Principal Names (SPNs)</div>
        <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
          {spns.map((s) => (
            <div key={s.spn} className="p-1.5 rounded bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] flex items-center justify-between text-[10px] gap-2">
              <span className="text-[var(--zorg-accent-cyan)] font-bold truncate">{s.spn}</span>
              <span className="text-[var(--zorg-text-secondary)] shrink-0">{s.targetAccountName} ({s.hostname})</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
