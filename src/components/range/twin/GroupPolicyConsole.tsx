/**
 * OMEGA ULTRA REALITY V1.5 — Group Policy Management Console (gpmc.msc)
 * Enterprise UI for Active Directory Sites, Domains, OUs, GPO Links, Security Filtering, and Enforcement.
 */

import React, { useState, useEffect, useRef } from 'react';
import { globalGroupPolicyEngine } from '../../../engine/reality/policy/GroupPolicyEngine';
import { GroupPolicyObject, GpoLink } from '../../../engine/reality/policy/types';
import { BASELINE_OUS } from '../../../engine/reality/identity/DirectoryStore';
import { globalNetworkEngine } from '../../../engine/reality/network/NetworkEngine';
import { globalSimulationRuntime } from '../../../engine/runtime/SimulationRuntime';
import type { WindowsMachine } from '../../../engine/reality/windows/WindowsMachine';
import {
  FolderTree,
  Shield,
  Link,
  Lock,
  CheckCircle2,
  XCircle,
  Layers,
  Sliders,
  RotateCcw,
  FileText,
  Building,
  Computer,
  UserCheck,
} from 'lucide-react';

type RealityGlobal = typeof globalThis & {
  globalRealityEngine?: {
    registry: {
      getMachine: (id: string) => WindowsMachine | undefined;
    };
  };
};

interface GroupPolicyConsoleProps {
  activeMachineId?: string;
  onRefresh?: () => void;
}

export const GroupPolicyConsole: React.FC<GroupPolicyConsoleProps> = ({ activeMachineId, onRefresh }) => {
  const store = globalGroupPolicyEngine.store;
  const [selectedOu, setSelectedOu] = useState<string>('OU=Workstations,DC=NEXORA,DC=LOCAL');
  const [selectedGpoId, setSelectedGpoId] = useState<string>('gpo-workstation-baseline');
  const [activeTab, setActiveTab] = useState<'scope' | 'computer' | 'user' | 'delegation'>('scope');
  const [, setRevision] = useState(0);
  const [applyState, setApplyState] = useState<'idle' | 'success' | 'failure'>('idle');
  const [applyMessage, setApplyMessage] = useState('');
  const selectedGpoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedGpoId && selectedGpoRef.current) {
      selectedGpoRef.current.scrollIntoView({ behavior: 'auto', block: 'nearest' });
    }
  }, [selectedGpoId]);

  const gpos = store.getAllGpos();
  const selectedGpo = store.getGpo(selectedGpoId);
  const links = store.getAllLinks();
  const selectedOuLinks = links
    .filter((link) => link.containerPath.toUpperCase() === selectedOu.toUpperCase())
    .sort((a, b) => a.linkOrder - b.linkOrder);
  const selectedGpoLinked = selectedOuLinks.some((link) => link.gpoId === selectedGpoId);
  const isBlockInheritance = store.isOuBlockingInheritance(selectedOu);
  const activeMachine = activeMachineId
    ? (globalThis as RealityGlobal).globalRealityEngine?.registry.getMachine(activeMachineId)
    : undefined;
  const lanmanRuntimeState = activeMachine?.getService('LanmanServer')?.status ?? 'UNKNOWN';
  const smbFirewallRuntimeState = globalNetworkEngine.firewall.isPortBlocked('TCP', 445) ? 'BLOCKED' : 'ALLOWED';

  const mutateSelectedGpo = (mutator: (gpo: GroupPolicyObject) => GroupPolicyObject) => {
    if (!selectedGpo) return;
    const updated = mutator(selectedGpo);
    store.saveGpo({
      ...updated,
      versionComputer: updated.versionComputer + 1,
      modifiedVirtualTime: globalSimulationRuntime.clock.getVirtualTime(),
    });
    setRevision((v) => v + 1);
    setApplyState('idle');
    setApplyMessage('');
  };

  const handleLanmanPolicyChange = (disabled: boolean) => {
    mutateSelectedGpo((gpo) => ({
      ...gpo,
      computerSettings: {
        ...gpo.computerSettings,
        serviceStartup: {
          ...(gpo.computerSettings.serviceStartup || {}),
          LanmanServer: disabled ? 'DISABLED' : 'AUTO',
        },
      },
    }));
  };

  const handleFirewallPolicyChange = (blocked: boolean) => {
    mutateSelectedGpo((gpo) => ({
      ...gpo,
      computerSettings: {
        ...gpo.computerSettings,
        firewallProfile: {
          ...(gpo.computerSettings.firewallProfile || {}),
          enabled: true,
          blockInboundSmb: blocked,
        },
      },
    }));
  };

  const handleApplyToActiveMachine = () => {
    if (!activeMachine) {
      setApplyState('failure');
      setApplyMessage('Active machine is unavailable.');
      return;
    }

    const session = activeMachine.getActiveSessions()[0];
    const result = globalGroupPolicyEngine.gpupdate(
      activeMachine,
      session?.userName,
      session?.userSid,
      true,
      globalSimulationRuntime.clock.getVirtualTime()
    );

    setApplyState(result.success ? 'success' : 'failure');
    setApplyMessage(result.output);
    setRevision((v) => v + 1);
    if (onRefresh) onRefresh();
  };

  const refreshConsole = () => {
    setRevision((value) => value + 1);
    if (onRefresh) onRefresh();
  };

  const handleToggleEnforced = (link: GpoLink) => {
    store.setLinkEnforced(link.id, !link.enforced);
    refreshConsole();
  };

  const handleToggleBlockInheritance = () => {
    store.setOuBlockInheritance(selectedOu, !isBlockInheritance);
    refreshConsole();
  };

  const handleToggleLinkEnabled = (link: GpoLink) => {
    store.setLinkEnabled(link.id, !link.enabled);
    refreshConsole();
  };

  const handleMoveLink = (link: GpoLink, delta: number) => {
    store.setLinkOrder(link.id, link.linkOrder + delta);
    refreshConsole();
  };

  const handleLinkSelectedGpo = () => {
    if (!selectedGpo || selectedGpoLinked) return;
    store.linkGpo(selectedOu, selectedGpo.id);
    refreshConsole();
  };

  const handleUnlinkGpo = (link: GpoLink) => {
    store.unlinkGpo(link.containerPath, link.gpoId);
    refreshConsole();
  };

  return (
    <div dir="ltr" data-testid="group-policy-console" className="flex flex-col h-full bg-[var(--zorg-bg-surface)] text-[var(--zorg-text-primary)] select-none font-sans text-xs text-left">
      {/* Top Console Bar */}
      <div className="h-10 px-4 bg-[var(--zorg-bg-elevated)] border-b border-[var(--zorg-border-subtle)] flex items-center justify-between shrink-0 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <FolderTree className="w-4 h-4 text-[var(--zorg-accent-cyan)] shrink-0" />
          <span className="font-bold text-[var(--zorg-text-primary)] truncate">Group Policy Management Console (GPMC)</span>
          <span className="text-[10px] font-mono text-[var(--zorg-accent-cyan)] shrink-0">
            · NEXORA.LOCAL
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (onRefresh) onRefresh();
            }}
            className="px-2.5 py-1 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] border border-[var(--zorg-border-subtle)] text-[var(--zorg-text-primary)] font-semibold flex items-center gap-1.5 transition-colors text-[11px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Refresh
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left: Forest & OU Navigation Tree */}
        <div data-testid="gpo-tree" className="w-64 bg-[var(--zorg-bg-elevated)] border-r border-[var(--zorg-border-subtle)] p-3 overflow-y-auto space-y-3 shrink-0 custom-scrollbar">
          <div className="text-[10px] font-bold text-[var(--zorg-text-muted)] px-1">
            Forest: NEXORA.LOCAL
          </div>

          <div className="space-y-1">
            <div className="font-semibold text-[var(--zorg-text-primary)] px-2 py-1 flex items-center gap-2 rounded bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)]">
              <Building className="w-3.5 h-3.5 text-[var(--zorg-accent-cyan)]" />
              <span>Domain: NEXORA.LOCAL</span>
            </div>

            <div className="pl-3 space-y-1 pt-1">
              {BASELINE_OUS.filter((ou) => ou.parentDn).map((ou) => (
                <button
                  type="button"
                  key={ou.dn}
                  onClick={() => setSelectedOu(ou.dn)}
                  className={`w-full text-left px-2 py-1.5 rounded flex items-center justify-between transition-colors ${
                    selectedOu === ou.dn
                      ? 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-accent-cyan)] border border-[var(--zorg-border-strong)] font-semibold'
                      : 'text-[var(--zorg-text-secondary)] hover:bg-[var(--zorg-bg-surface)] hover:text-[var(--zorg-text-primary)]'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <FolderTree className="w-3.5 h-3.5 text-[var(--zorg-text-muted)] shrink-0" />
                    <span className="truncate">{ou.name}</span>
                  </div>
                  {store.isOuBlockingInheritance(ou.dn) && (
                    <span title="Block Inheritance Enabled">
                      <Lock className="w-3 h-3 text-[var(--zorg-accent-rose)] shrink-0" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 text-[10px] font-bold text-[var(--zorg-text-muted)] px-1">
            Group Policy Objects ({gpos.length})
          </div>

          <div className="space-y-1">
            {gpos.map((gpo) => (
              <button
                type="button"
                key={gpo.id}
                data-testid={`gpo-item-${gpo.id}`}
                onClick={() => setSelectedGpoId(gpo.id)}
                className={`w-full text-left px-2.5 py-1.5 rounded flex items-center gap-2 transition-colors ${
                  selectedGpoId === gpo.id
                    ? 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-accent-indigo)] border border-[var(--zorg-accent-indigo)] font-semibold'
                    : 'text-[var(--zorg-text-secondary)] hover:bg-[var(--zorg-bg-surface)] hover:text-[var(--zorg-text-primary)]'
                }`}
              >
                <Shield className="w-3.5 h-3.5 text-[var(--zorg-accent-amber)] shrink-0" />
                <span className="truncate">{gpo.displayName}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Selected OU & GPO Details */}
        <div className="flex-1 flex flex-col overflow-y-auto p-4 space-y-4 custom-scrollbar bg-[var(--zorg-bg-surface)]">
          {/* Selected OU Banner & Inheritance Toggle */}
          <div className="p-3.5 bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] rounded-lg flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-mono text-[var(--zorg-accent-cyan)] font-semibold">
                Organizational Unit (OU) Scope
              </div>
              <div className="text-sm font-bold text-[var(--zorg-text-primary)]">{selectedOu}</div>
            </div>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--zorg-text-primary)] bg-[var(--zorg-bg-surface)] px-3 py-1.5 rounded border border-[var(--zorg-border-subtle)]">
                <input
                  type="checkbox"
                  data-testid={`ou-block-inheritance-${selectedOu.replace(/[^a-zA-Z0-9]/g, '-')}`}
                  checked={isBlockInheritance}
                  onChange={handleToggleBlockInheritance}
                  className="rounded border-[var(--zorg-border-strong)] text-[var(--zorg-accent-cyan)]"
                />
                <span>Block Inheritance</span>
              </label>
            </div>
          </div>

          {/* GPO Links in Selected OU */}
          <div className="bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] rounded-lg p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="text-xs font-bold text-[var(--zorg-text-primary)] flex items-center gap-2">
                <Link className="w-4 h-4 text-[var(--zorg-accent-cyan)]" />
                <span>GPO Links in {selectedOu.split(',')[0]}</span>
              </div>
              <button
                type="button"
                data-testid="gpo-link-selected"
                disabled={!selectedGpo || selectedGpoLinked}
                onClick={handleLinkSelectedGpo}
                className="rounded border border-[var(--zorg-border-strong)] bg-[var(--zorg-bg-surface)] px-2.5 py-1 text-[10px] font-bold text-[var(--zorg-accent-cyan)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {selectedGpoLinked ? 'Already Linked' : 'Link Selected GPO'}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse tabular-nums">
                <thead>
                  <tr className="border-b border-[var(--zorg-border-subtle)] text-[var(--zorg-text-muted)] text-[10px] font-mono">
                    <th className="py-1.5 px-2">Link Order</th>
                    <th className="py-1.5 px-2">GPO Name</th>
                    <th className="py-1.5 px-2">Enabled</th>
                    <th className="py-1.5 px-2">Enforced (No Override)</th>
                    <th className="py-1.5 px-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--zorg-border-subtle)]">
                  {selectedOuLinks.map((link) => {
                      const linkedGpo = store.getGpo(link.gpoId);
                      return (
                        <tr key={link.id} data-testid={`gpo-link-${link.gpoId}`} className="hover:bg-[var(--zorg-bg-surface)]/60">
                          <td className="py-2 px-2 font-mono text-[var(--zorg-accent-cyan)] font-bold">
                            <span data-testid={`gpo-link-order-${link.gpoId}`}>{link.linkOrder}</span>
                          </td>
                          <td className="py-2 px-2 font-semibold text-[var(--zorg-text-primary)]">{linkedGpo?.displayName || link.gpoId}</td>
                          <td className="py-2 px-2">
                            <button
                              type="button"
                              data-testid={`gpo-link-enabled-${link.gpoId}`}
                              onClick={() => handleToggleLinkEnabled(link)}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                                link.enabled
                                  ? 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-accent-emerald)] border-[var(--zorg-accent-emerald)]'
                                  : 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-text-muted)] border-[var(--zorg-border-subtle)]'
                              }`}
                            >
                              {link.enabled ? 'YES' : 'NO'}
                            </button>
                          </td>
                          <td className="py-2 px-2">
                            <button
                              type="button"
                              data-testid={`gpo-enforced-${link.gpoId}`}
                              onClick={() => handleToggleEnforced(link)}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 border ${
                                link.enforced
                                  ? 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-accent-amber)] border-[var(--zorg-accent-amber)]'
                                  : 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-text-muted)] border-[var(--zorg-border-subtle)]'
                              }`}
                            >
                              <Lock className="w-3 h-3" />
                              {link.enforced ? 'ENFORCED' : 'NOT ENFORCED'}
                            </button>
                          </td>
                          <td className="py-2 px-2">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                data-testid={`gpo-link-order-up-${link.gpoId}`}
                                disabled={link.linkOrder <= 1}
                                onClick={() => handleMoveLink(link, -1)}
                                className="rounded border border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--zorg-text-primary)] disabled:opacity-30"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                data-testid={`gpo-link-order-down-${link.gpoId}`}
                                disabled={link.linkOrder >= selectedOuLinks.length}
                                onClick={() => handleMoveLink(link, 1)}
                                className="rounded border border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--zorg-text-primary)] disabled:opacity-30"
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                data-testid={`gpo-unlink-${link.gpoId}`}
                                onClick={() => handleUnlinkGpo(link)}
                                className="rounded border border-[var(--zorg-accent-rose)] bg-[var(--zorg-bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--zorg-accent-rose)]"
                              >
                                Unlink
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  {selectedOuLinks.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-3 px-2 text-center text-[var(--zorg-text-muted)]">
                        No direct GPO links configured on this OU.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Selected GPO Detailed View */}
          {selectedGpo && (
            <div ref={selectedGpoRef} className="bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] rounded-lg overflow-hidden flex flex-col relative z-10">
              {/* Header Tabs */}
              <div className="px-3 py-2 bg-[var(--zorg-bg-elevated)] border-b border-[var(--zorg-border-subtle)] flex flex-wrap items-center justify-between gap-2 relative z-10">
                <div className="flex items-center gap-2 min-w-0">
                  <Shield className="w-4 h-4 text-[var(--zorg-accent-amber)] shrink-0" />
                  <span className="font-bold text-[var(--zorg-text-primary)] text-sm truncate">{selectedGpo.displayName}</span>
                  <span className="text-[10px] font-mono text-[var(--zorg-text-muted)] shrink-0">{selectedGpo.guid}</span>
                </div>

                <div className="flex items-center gap-1 bg-[var(--zorg-bg-surface)] p-1 rounded border border-[var(--zorg-border-subtle)]">
                  <button
                    type="button"
                    onClick={() => setActiveTab('scope')}
                    className={`px-2.5 py-1 rounded text-[10px] font-bold transition-colors ${activeTab === 'scope' ? 'bg-[var(--zorg-accent-cyan)] text-white' : 'text-[var(--zorg-text-secondary)] hover:text-[var(--zorg-text-primary)]'}`}
                  >
                    Security Scope
                  </button>
                  <button
                    type="button"
                    data-testid="gpo-tab-computer-config"
                    onClick={() => setActiveTab('computer')}
                    className={`px-2.5 py-1 rounded text-[10px] font-bold transition-colors ${activeTab === 'computer' ? 'bg-[var(--zorg-accent-cyan)] text-white' : 'text-[var(--zorg-text-secondary)] hover:text-[var(--zorg-text-primary)]'}`}
                  >
                    Computer Config
                  </button>
                  <button
                    type="button"
                    data-testid="gpo-tab-user-config"
                    onClick={() => setActiveTab('user')}
                    className={`px-2.5 py-1 rounded text-[10px] font-bold transition-colors ${activeTab === 'user' ? 'bg-[var(--zorg-accent-cyan)] text-white' : 'text-[var(--zorg-text-secondary)] hover:text-[var(--zorg-text-primary)]'}`}
                  >
                    User Config
                  </button>
                </div>
              </div>

              <div className="p-4 space-y-3 bg-[var(--zorg-bg-surface)]">
                {activeTab === 'scope' && (
                  <div className="space-y-3">
                    <div className="text-xs font-bold text-[var(--zorg-text-secondary)]">Security Filtering (Applies To):</div>
                    <div className="flex flex-wrap gap-2">
                      {selectedGpo.securityFilterSids.map((sid) => (
                        <span key={sid} className="px-2.5 py-1 rounded bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] text-[var(--zorg-accent-cyan)] font-mono text-[11px] flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-[var(--zorg-accent-cyan)]" />
                          <span>{sid === 'S-1-5-11' ? 'Authenticated Users (S-1-5-11)' : sid}</span>
                        </span>
                      ))}
                    </div>

                    {selectedGpo.wmiFilterId && (
                      <div className="pt-2">
                        <div className="text-xs font-bold text-[var(--zorg-text-secondary)]">WMI Filter Attached:</div>
                        <div className="mt-1 px-3 py-1.5 rounded bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] text-[var(--zorg-accent-indigo)] font-mono text-xs inline-block">
                          {selectedGpo.wmiFilterId}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'computer' && (
                  <div className="space-y-3 font-mono text-[11px]">
                    <pre className="p-3 bg-[var(--zorg-bg-elevated)] rounded border border-[var(--zorg-border-subtle)] text-[var(--zorg-text-primary)] overflow-x-auto custom-scrollbar">
                      {JSON.stringify(selectedGpo.computerSettings, null, 2)}
                    </pre>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 font-sans" data-testid="gpo-policy-lab-controls">
                      <label className="flex items-center justify-between gap-3 rounded border border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] p-3 cursor-pointer">
                        <div>
                          <div className="font-semibold text-[var(--zorg-text-primary)]">Disable LanmanServer</div>
                          <div className="text-[10px] text-[var(--zorg-text-muted)]">Service startup policy consequence</div>
                        </div>
                        <input
                          type="checkbox"
                          data-testid="policy-lanman-disabled"
                          checked={selectedGpo.computerSettings.serviceStartup?.LanmanServer === 'DISABLED'}
                          onChange={(e) => handleLanmanPolicyChange(e.target.checked)}
                        />
                      </label>

                      <label className="flex items-center justify-between gap-3 rounded border border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] p-3 cursor-pointer">
                        <div>
                          <div className="font-semibold text-[var(--zorg-text-primary)]">Block SMB TCP/445</div>
                          <div className="text-[10px] text-[var(--zorg-text-muted)]">Firewall policy consequence</div>
                        </div>
                        <input
                          type="checkbox"
                          data-testid="policy-smb-firewall-blocked"
                          checked={selectedGpo.computerSettings.firewallProfile?.blockInboundSmb === true}
                          onChange={(e) => handleFirewallPolicyChange(e.target.checked)}
                        />
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 font-sans">
                      <button
                        type="button"
                        data-testid="gpo-apply-active-machine"
                        onClick={handleApplyToActiveMachine}
                        className="rounded border border-[var(--zorg-accent-cyan)] bg-[var(--zorg-bg-elevated)] px-3 py-1.5 text-[11px] font-bold text-[var(--zorg-accent-cyan)] hover:bg-[var(--zorg-bg-canvas)]"
                      >
                        Apply / gpupdate {activeMachineId || ''}
                      </button>
                      <span data-testid="gpo-runtime-lanman" data-state={lanmanRuntimeState} className="rounded border border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] px-2 py-1 text-[10px] text-[var(--zorg-text-secondary)] font-mono">
                        LanmanServer: {lanmanRuntimeState}
                      </span>
                      <span data-testid="gpo-runtime-smb-firewall" data-state={smbFirewallRuntimeState} className="rounded border border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] px-2 py-1 text-[10px] text-[var(--zorg-text-secondary)] font-mono">
                        SMB Firewall: {smbFirewallRuntimeState}
                      </span>
                    </div>

                    <div
                      data-testid="gpo-apply-result"
                      data-state={applyState}
                      className="min-h-6 rounded border border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] px-2 py-1 text-[10px] text-[var(--zorg-text-primary)] whitespace-pre-wrap"
                    >
                      {applyMessage}
                    </div>
                  </div>
                )}

                {activeTab === 'user' && (
                  <div className="space-y-3 font-mono text-[11px]">
                    <pre className="p-3 bg-[var(--zorg-bg-elevated)] rounded border border-[var(--zorg-border-subtle)] text-[var(--zorg-text-primary)] overflow-x-auto custom-scrollbar">
                      {JSON.stringify(selectedGpo.userSettings, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
