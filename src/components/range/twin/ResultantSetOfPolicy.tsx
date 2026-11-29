/**
 * OMEGA ULTRA REALITY V1.5 — Resultant Set of Policy (RSOP.msc)
 * Inspects calculated effective policies, winning source GPOs, precedence, and filtering reasons.
 */

import React, { useState } from 'react';
import { globalGroupPolicyEngine } from '../../../engine/reality/policy/GroupPolicyEngine';
import { RsopResult } from '../../../engine/reality/policy/types';
import { globalRealityEngine } from '../../../engine/reality/RealityEngine';
import {
  Layers,
  Shield,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Computer,
  User,
  Sliders,
  Info,
} from 'lucide-react';

interface ResultantSetOfPolicyProps {
  activeMachineId?: string;
  onRefresh?: () => void;
}

export const ResultantSetOfPolicy: React.FC<ResultantSetOfPolicyProps> = ({
  activeMachineId = 'FIN-WS01',
  onRefresh,
}) => {
  const [selectedMachineId, setSelectedMachineId] = useState<string>(activeMachineId);
  const [selectedUserName, setSelectedUserName] = useState<string>('sara.finance');

  const machine = globalRealityEngine.registry.getMachine(selectedMachineId);
  const mCtx = machine
    ? globalGroupPolicyEngine.getMachineContext(machine)
    : {
        machineId: selectedMachineId,
        hostname: selectedMachineId,
        domain: 'NEXORA.LOCAL',
        isDomainJoined: true,
        ouPath: 'OU=Workstations,DC=NEXORA,DC=LOCAL',
        machineRole: 'WORKSTATION' as const,
        computerSid: `S-1-5-21-99887766-${selectedMachineId}`,
        computerGroupSids: ['S-1-5-21-99887766-515', 'S-1-5-11'],
      };

  const uCtx = globalGroupPolicyEngine.getUserContext(selectedUserName);

  const rsop: RsopResult = globalGroupPolicyEngine.processor.processPolicy(mCtx, uCtx);

  return (
    <div dir="ltr" data-testid="rsop-panel" className="flex flex-col h-full bg-[var(--zorg-bg-surface)] text-[var(--zorg-text-primary)] select-none font-sans text-xs text-left">
      {/* Top RSOP Toolbar */}
      <div className="min-h-10 px-4 py-1.5 bg-[var(--zorg-bg-elevated)] border-b border-[var(--zorg-border-subtle)] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[var(--zorg-accent-indigo)]" />
          <span className="font-bold text-[var(--zorg-text-primary)]">Resultant Set of Policy (RSOP.msc)</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Target Machine Selector */}
          <div className="flex items-center gap-1.5 text-[11px]">
            <Computer className="w-3.5 h-3.5 text-[var(--zorg-text-muted)]" />
            <select
              value={selectedMachineId}
              onChange={(e) => setSelectedMachineId(e.target.value)}
              className="bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] rounded px-2 py-0.5 text-[var(--zorg-text-primary)] text-xs font-semibold outline-none focus:border-[var(--zorg-accent-cyan)]"
            >
              <option value="FIN-WS01">FIN-WS01 (Workstation)</option>
              <option value="HR-WS01">HR-WS01 (Workstation)</option>
              <option value="IT-WS01">IT-WS01 (Workstation)</option>
              <option value="FILE01">FILE01 (Server)</option>
              <option value="DC01">DC01 (Domain Controller)</option>
            </select>
          </div>

          {/* Target User Selector */}
          <div className="flex items-center gap-1.5 text-[11px]">
            <User className="w-3.5 h-3.5 text-[var(--zorg-text-muted)]" />
            <select
              value={selectedUserName}
              onChange={(e) => setSelectedUserName(e.target.value)}
              className="bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] rounded px-2 py-0.5 text-[var(--zorg-text-primary)] text-xs font-semibold outline-none focus:border-[var(--zorg-accent-cyan)]"
            >
              <option value="sara.finance">sara.finance (Finance)</option>
              <option value="omar.hr">omar.hr (HR)</option>
              <option value="ali.it">ali.it (IT Admin)</option>
              <option value="administrator">administrator (Domain Admin)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              if (onRefresh) onRefresh();
            }}
            className="px-2.5 py-1 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] border border-[var(--zorg-border-subtle)] text-[var(--zorg-text-primary)] font-semibold flex items-center gap-1.5 transition-colors text-[11px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Refresh RSOP
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-y-auto p-4 gap-4 bg-[var(--zorg-bg-surface)] custom-scrollbar tabular-nums">
        {/* Left Column: Applied vs Denied GPOs */}
        <div className="w-full lg:w-80 space-y-4 shrink-0 flex flex-col">
          {/* Applied Computer GPOs */}
          <div className="bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] rounded-lg p-3 space-y-2">
            <div className="text-xs font-bold text-[var(--zorg-text-primary)] flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--zorg-accent-emerald)]" />
                <span>Applied Computer GPOs</span>
              </span>
              <span className="text-[11px] font-mono text-[var(--zorg-accent-emerald)] font-bold">
                {rsop.appliedComputerGpos.length}
              </span>
            </div>

            <div className="space-y-1.5 pt-1">
              {rsop.appliedComputerGpos.map((g) => (
                <div key={g.gpoId} className="p-2 rounded bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] text-xs flex items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--zorg-text-primary)] truncate">{g.gpoName}</span>
                  {g.enforced && <span className="text-[10px] text-[var(--zorg-accent-amber)] font-bold shrink-0">ENFORCED</span>}
                </div>
              ))}
              {rsop.appliedComputerGpos.length === 0 && (
                <div className="p-2 text-[var(--zorg-text-muted)] text-center">No computer GPOs applied.</div>
              )}
            </div>
          </div>

          {/* Applied User GPOs */}
          <div className="bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] rounded-lg p-3 space-y-2">
            <div className="text-xs font-bold text-[var(--zorg-text-primary)] flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--zorg-accent-emerald)]" />
                <span>Applied User GPOs</span>
              </span>
              <span className="text-[11px] font-mono text-[var(--zorg-accent-emerald)] font-bold">
                {rsop.appliedUserGpos.length}
              </span>
            </div>

            <div className="space-y-1.5 pt-1">
              {rsop.appliedUserGpos.map((g) => (
                <div key={g.gpoId} className="p-2 rounded bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] text-xs flex items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--zorg-text-primary)] truncate">{g.gpoName}</span>
                  {g.enforced && <span className="text-[10px] text-[var(--zorg-accent-amber)] font-bold shrink-0">ENFORCED</span>}
                </div>
              ))}
              {rsop.appliedUserGpos.length === 0 && (
                <div className="p-2 text-[var(--zorg-text-muted)] text-center">No user GPOs applied.</div>
              )}
            </div>
          </div>

          {/* Denied GPOs */}
          <div className="bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] rounded-lg p-3 space-y-2 flex-1 overflow-y-auto custom-scrollbar">
            <div className="text-xs font-bold text-[var(--zorg-text-primary)] flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <XCircle className="w-4 h-4 text-[var(--zorg-accent-rose)]" />
                <span>Denied / Inapplicable GPOs</span>
              </span>
              <span className="text-[11px] font-mono text-[var(--zorg-accent-rose)] font-bold">
                {rsop.deniedComputerGpos.length + rsop.deniedUserGpos.length}
              </span>
            </div>

            <div className="space-y-1.5 pt-1">
              {[...rsop.deniedComputerGpos, ...rsop.deniedUserGpos].map((g) => (
                <div key={g.gpoId} className="p-2 rounded bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] text-xs space-y-1">
                  <div className="font-semibold text-[var(--zorg-text-primary)] truncate">{g.gpoName}</div>
                  <div className="text-[10px] text-[var(--zorg-accent-rose)] leading-tight">{g.denialReason}</div>
                </div>
              ))}
              {rsop.deniedComputerGpos.length + rsop.deniedUserGpos.length === 0 && (
                <div className="p-2 text-[var(--zorg-text-muted)] text-center">No denied GPOs.</div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Precedence & Winning Setting Sources */}
        <div className="flex-1 min-w-0 bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] rounded-lg p-4 flex flex-col overflow-hidden space-y-3">
          <div className="text-xs font-bold text-[var(--zorg-text-primary)] flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[var(--zorg-accent-cyan)]" />
            <span>Effective Policy Precedence & Winning Sources</span>
          </div>

          <div className="flex-1 overflow-y-auto overflow-x-auto custom-scrollbar space-y-2 pr-1">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--zorg-border-subtle)] text-[var(--zorg-text-muted)] text-[10px] font-mono">
                  <th className="py-1.5 px-2">Setting Key</th>
                  <th className="py-1.5 px-2">Effective Value</th>
                  <th className="py-1.5 px-2">Winning Source GPO</th>
                  <th className="py-1.5 px-2">Scope</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--zorg-border-subtle)]">
                {Object.entries(rsop.settingSources).map(([key, source]) => (
                  <tr key={key} data-testid={`rsop-setting-${key.replace(/[^a-zA-Z0-9]/g, '-')}`} className="hover:bg-[var(--zorg-bg-surface)]/60 font-mono">
                    <td className="py-2 px-2 text-[var(--zorg-accent-cyan)] font-semibold">{key}</td>
                    <td className="py-2 px-2 text-[var(--zorg-text-primary)] font-mono truncate max-w-[200px]">
                      {typeof source.effectiveValue === 'object' ? JSON.stringify(source.effectiveValue) : String(source.effectiveValue)}
                    </td>
                    <td className="py-2 px-2 text-[var(--zorg-accent-amber)] font-semibold truncate max-w-[200px]">
                      {source.winningGpoName}
                    </td>
                    <td className="py-2 px-2">
                      <span className={`text-[10px] font-bold ${source.scope === 'Computer' ? 'text-[var(--zorg-accent-cyan)]' : 'text-[var(--zorg-accent-indigo)]'}`}>
                        {source.scope}
                      </span>
                    </td>
                  </tr>
                ))}
                {Object.keys(rsop.settingSources).length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-[var(--zorg-text-muted)]">
                      No policy settings applied.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
