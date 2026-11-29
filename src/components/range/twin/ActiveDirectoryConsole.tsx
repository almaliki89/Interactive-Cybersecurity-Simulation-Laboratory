/**
 * OMEGA ULTRA REALITY V1.3 — Active Directory Administrative Console UI
 * Interactive AD Users & Computers view (OUs, Users, Groups, Computers, SPNs, Active Sessions).
 */

import React, { useState } from 'react';
import { globalActiveDirectoryEngine } from '../../../engine/reality/identity/ActiveDirectoryEngine';
import {
  Users,
  Folder,
  Shield,
  Laptop,
  Key,
  Database,
  CheckCircle2,
  XCircle,
  Clock,
  UserCheck,
  Building,
  Activity,
  Layers,
} from 'lucide-react';

interface ActiveDirectoryConsoleProps {
  language?: 'en' | 'ar';
}

export const ActiveDirectoryConsole: React.FC<ActiveDirectoryConsoleProps> = ({ language = 'en' }) => {
  const [activeSubTab, setActiveTab] = useState<'ous' | 'users' | 'groups' | 'computers' | 'spns' | 'sessions'>('users');
  const [selectedUser, setSelectedUser] = useState<string | null>('sara.finance');

  const ous = globalActiveDirectoryEngine.store.getAllOUs();
  const users = globalActiveDirectoryEngine.store.getAllUsers();
  const groups = globalActiveDirectoryEngine.store.getAllGroups();
  const computers = globalActiveDirectoryEngine.store.getAllComputers();
  const spns = globalActiveDirectoryEngine.spnRegistry.getAllSpns();
  const stats = globalActiveDirectoryEngine.dc.getStats();

  const isAr = language === 'ar';

  const userObj = selectedUser ? globalActiveDirectoryEngine.store.findUser(selectedUser) : null;
  const userGroups = selectedUser ? globalActiveDirectoryEngine.groupResolver.resolveUserGroupNames(selectedUser) : [];

  return (
    <div dir="ltr" data-testid="ad-console" className="flex-1 flex flex-col h-full bg-[var(--zorg-bg-surface)] text-[var(--zorg-text-primary)] font-sans text-xs overflow-hidden select-none border border-[var(--zorg-border-subtle)] rounded-xl text-left">
      {/* Header Banner */}
      <div className="p-3 bg-[var(--zorg-bg-elevated)] border-b border-[var(--zorg-border-subtle)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-strong)] flex items-center justify-center text-[var(--zorg-accent-cyan)] shrink-0">
            <Building className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold font-mono text-[var(--zorg-text-primary)] flex items-center gap-2">
              <span>NEXORA.LOCAL</span>
              <span className="text-[10px] text-[var(--zorg-accent-emerald)] font-semibold">
                · HEALTHY
              </span>
            </div>
            <div className="text-[10px] text-[var(--zorg-text-muted)] font-mono truncate">
              {isAr ? 'مركز إدارة الأجهزة والهويات (Active Directory Administrative Center)' : 'Active Directory Administrative Center'}
            </div>
          </div>
        </div>

        {/* Domain Health Stats */}
        <div className="flex items-center gap-3 text-[10px] font-mono tabular-nums">
          <div className="bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] px-2 py-1 rounded">
            <span className="text-[var(--zorg-text-muted)]">Users: </span>
            <span className="text-[var(--zorg-accent-cyan)] font-bold">{users.length}</span>
          </div>
          <div className="bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] px-2 py-1 rounded">
            <span className="text-[var(--zorg-text-muted)]">Groups: </span>
            <span className="text-[var(--zorg-accent-cyan)] font-bold">{groups.length}</span>
          </div>
          <div className="bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] px-2 py-1 rounded">
            <span className="text-[var(--zorg-text-muted)]">Computers: </span>
            <span className="text-[var(--zorg-accent-cyan)] font-bold">{computers.length}</span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex overflow-x-auto no-scrollbar border-b border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] text-[11px] font-mono">
        {[
          { id: 'users', icon: Users, label: isAr ? 'المستخدمون' : 'Users' },
          { id: 'groups', icon: Shield, label: isAr ? 'المجموعات' : 'Groups' },
          { id: 'computers', icon: Laptop, label: isAr ? 'الأجهزة' : 'Computers' },
          { id: 'spns', icon: Key, label: isAr ? 'خوادم SPNs' : 'SPNs' },
          { id: 'ous', icon: Folder, label: isAr ? 'الوحدات التنظيمية OUs' : 'OUs' },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-2 px-3 flex items-center justify-center gap-1.5 border-b-2 transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-[var(--zorg-accent-cyan)] text-[var(--zorg-accent-cyan)] font-bold bg-[var(--zorg-bg-surface)]'
                  : 'border-transparent text-[var(--zorg-text-secondary)] hover:text-[var(--zorg-text-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Split Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left List */}
        <div className="w-1/2 border-r border-[var(--zorg-border-subtle)] overflow-y-auto p-2 space-y-1 bg-[var(--zorg-bg-surface)]">
          {activeSubTab === 'users' &&
            users.map((u) => {
              const isSelected = selectedUser === u.samAccountName;
              return (
                <div
                  key={u.id}
                  data-testid={`ad-user-${u.samAccountName}`}
                  onClick={() => setSelectedUser(u.samAccountName)}
                  className={`p-2.5 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-[var(--zorg-bg-elevated)] border-[var(--zorg-accent-cyan)] text-[var(--zorg-text-primary)]'
                      : 'bg-[var(--zorg-bg-elevated)]/50 border-[var(--zorg-border-subtle)] hover:bg-[var(--zorg-bg-elevated)] text-[var(--zorg-text-secondary)]'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-2">
                    <Users className="w-4 h-4 text-[var(--zorg-accent-cyan)] shrink-0" />
                    <div className="truncate">
                      <div className="font-bold font-mono text-xs text-[var(--zorg-text-primary)]">{u.samAccountName}</div>
                      <div className="text-[10px] text-[var(--zorg-text-muted)] truncate">{u.displayName}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-[var(--zorg-text-muted)] shrink-0">
                    {u.ou.split(',')[0].replace('OU=', '')}
                  </span>
                </div>
              );
            })}

          {activeSubTab === 'groups' &&
            groups.map((g) => (
              <div
                key={g.id}
                className="p-2.5 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] flex items-center justify-between gap-2 text-[var(--zorg-text-secondary)]"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Shield className="w-4 h-4 text-[var(--zorg-accent-amber)] shrink-0" />
                  <div className="truncate">
                    <div className="font-bold font-mono text-xs text-[var(--zorg-text-primary)]">{g.name}</div>
                    <div className="text-[10px] text-[var(--zorg-text-muted)] truncate">{g.description || g.scope}</div>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-[var(--zorg-text-muted)] tabular-nums shrink-0">
                  {g.members.length} members
                </span>
              </div>
            ))}

          {activeSubTab === 'computers' &&
            computers.map((c) => (
              <div
                key={c.id}
                className="p-2.5 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] flex items-center justify-between gap-2 text-[var(--zorg-text-secondary)] tabular-nums"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Laptop className="w-4 h-4 text-[var(--zorg-accent-emerald)] shrink-0" />
                  <div className="truncate">
                    <div className="font-bold font-mono text-xs text-[var(--zorg-text-primary)]">{c.hostname}</div>
                    <div className="text-[10px] text-[var(--zorg-text-muted)] truncate">{c.osType}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10px] font-mono text-[var(--zorg-accent-cyan)]">{c.ipAddress}</div>
                  <div className="text-[9px] font-mono text-[var(--zorg-accent-emerald)] font-bold">{c.secureChannelState}</div>
                </div>
              </div>
            ))}

          {activeSubTab === 'spns' &&
            spns.map((s) => (
              <div
                key={s.spn}
                className="p-2.5 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] flex items-center justify-between gap-2 text-[var(--zorg-text-secondary)] font-mono text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Key className="w-4 h-4 text-[var(--zorg-accent-cyan)] shrink-0" />
                  <div className="min-w-0">
                    <div className="font-bold text-[var(--zorg-accent-cyan)] truncate">{s.spn}</div>
                    <div className="text-[10px] text-[var(--zorg-text-muted)]">Host: {s.hostname}</div>
                  </div>
                </div>
                <span className="text-[10px] text-[var(--zorg-text-muted)] shrink-0">
                  {s.targetAccountName}
                </span>
              </div>
            ))}

          {activeSubTab === 'ous' &&
            ous.map((ou) => (
              <div
                key={ou.dn}
                className="p-2.5 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] flex items-center justify-between text-[var(--zorg-text-secondary)] font-mono text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Folder className="w-4 h-4 text-[var(--zorg-accent-amber)] shrink-0" />
                  <div className="min-w-0">
                    <div className="font-bold text-[var(--zorg-text-primary)] truncate">{ou.name}</div>
                    <div className="text-[10px] text-[var(--zorg-text-muted)] truncate">{ou.dn}</div>
                  </div>
                </div>
              </div>
            ))}
        </div>

        {/* Right Details Inspector */}
        <div className="w-1/2 p-3 overflow-y-auto bg-[var(--zorg-bg-elevated)]/40 font-mono text-xs" data-testid="ad-user-details">
          {userObj ? (
            <div className="space-y-3">
              <div className="pb-2 border-b border-[var(--zorg-border-subtle)]">
                <div className="text-sm font-bold text-[var(--zorg-text-primary)] flex flex-wrap items-center gap-1.5">
                  <span>{userObj.displayName}</span>
                  <span className="text-[10px] text-[var(--zorg-accent-cyan)] font-mono">
                    · {userObj.samAccountName}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--zorg-text-muted)] mt-0.5" data-testid="ad-user-upn">{userObj.upn}</div>
              </div>

              <div className="space-y-1.5 text-[11px] tabular-nums">
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--zorg-text-muted)]">Object SID:</span>
                  <span className="text-[var(--zorg-text-primary)] font-mono text-[10px] truncate" data-testid="ad-user-sid">{userObj.sid}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--zorg-text-muted)]">OU Location:</span>
                  <span className="text-[var(--zorg-text-secondary)] text-[10px] truncate">{userObj.ou}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--zorg-text-muted)]">Account Enabled:</span>
                  <span className="text-[var(--zorg-accent-emerald)] font-bold" data-testid="ad-user-enabled">{userObj.enabled ? 'YES' : 'NO'}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--zorg-text-muted)]">UAC Flags:</span>
                  <span className="text-[var(--zorg-accent-amber)]">0x200 (NORMAL_ACCOUNT)</span>
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--zorg-border-subtle)] space-y-1.5" data-testid="ad-user-groups">
                <div className="text-[10px] text-[var(--zorg-text-muted)] font-bold">Group Memberships ({userGroups.length})</div>
                <div className="space-y-1">
                  {userGroups.map((gName) => (
                    <div key={gName} className="p-1.5 rounded bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] flex items-center gap-1.5 text-[11px]">
                      <Shield className="w-3.5 h-3.5 text-[var(--zorg-accent-amber)] shrink-0" />
                      <span className="text-[var(--zorg-text-primary)]">{gName}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-[var(--zorg-text-muted)] text-center">
              Select an object on the left to inspect Active Directory attributes
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
