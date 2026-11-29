/**
 * OMEGA ULTRA REALITY V1.4 — Task Manager UI (taskmgr.exe)
 * High-fidelity Windows Task Manager showing live simulated processes,
 * user sessions, system services, and resource utilization.
 */

import React, { useState } from 'react';
import {
  Activity,
  Cpu,
  HardDrive,
  Users,
  Shield,
  Square,
  Search,
  CheckCircle2,
} from 'lucide-react';
import { WindowsDesktopEngine } from '../../../engine/reality/windows/WindowsDesktopEngine';
import { WindowsProcess } from '../../../engine/reality/windows/types';

interface TaskManagerProps {
  desktop: WindowsDesktopEngine;
}

export const TaskManager: React.FC<TaskManagerProps> = ({ desktop }) => {
  const [activeTab, setActiveTab] = useState<'PROCESSES' | 'PERFORMANCE' | 'USERS' | 'SERVICES'>('PROCESSES');
  const [selectedPid, setSelectedPid] = useState<number | null>(null);
  const [processes, setProcesses] = useState<WindowsProcess[]>(desktop.processes.getAllProcesses());
  const [searchFilter, setSearchFilter] = useState<string>('');

  const refreshProcesses = () => {
    setProcesses(desktop.processes.getAllProcesses());
  };

  const handleEndTask = (pid: number) => {
    desktop.processes.terminateProcess(pid);
    refreshProcesses();
  };

  const runningProcesses = processes.filter((p) => p.status === 'RUNNING');
  const filtered = runningProcesses.filter((p) =>
    p.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
    p.userName.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const totalCpu = runningProcesses.reduce((acc, p) => acc + p.cpuPercentSimulated, 0).toFixed(1);
  const totalMemMb = runningProcesses.reduce((acc, p) => acc + p.memoryMbSimulated, 0).toFixed(0);

  return (
    <div
      data-testid="task-manager"
      className="flex flex-col h-full bg-[var(--zorg-bg-surface)] text-[var(--zorg-text-primary)] font-sans select-none"
    >
      {/* Top Tab Bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[var(--zorg-bg-elevated)] border-b border-[var(--zorg-border-subtle)] text-xs gap-2">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          <button
            type="button"
            data-testid="tab-processes"
            onClick={() => setActiveTab('PROCESSES')}
            className={`px-3 py-1 rounded font-medium transition-colors whitespace-nowrap ${
              activeTab === 'PROCESSES'
                ? 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-accent-cyan)] border border-[var(--zorg-border-strong)]'
                : 'text-[var(--zorg-text-secondary)] hover:text-[var(--zorg-text-primary)] hover:bg-[var(--zorg-bg-surface)]'
            }`}
          >
            Processes
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('PERFORMANCE')}
            className={`px-3 py-1 rounded font-medium transition-colors whitespace-nowrap ${
              activeTab === 'PERFORMANCE'
                ? 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-accent-cyan)] border border-[var(--zorg-border-strong)]'
                : 'text-[var(--zorg-text-secondary)] hover:text-[var(--zorg-text-primary)] hover:bg-[var(--zorg-bg-surface)]'
            }`}
          >
            Performance
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('USERS')}
            className={`px-3 py-1 rounded font-medium transition-colors whitespace-nowrap ${
              activeTab === 'USERS'
                ? 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-accent-cyan)] border border-[var(--zorg-border-strong)]'
                : 'text-[var(--zorg-text-secondary)] hover:text-[var(--zorg-text-primary)] hover:bg-[var(--zorg-bg-surface)]'
            }`}
          >
            Users
          </button>
          <button
            type="button"
            data-testid="tab-services"
            onClick={() => setActiveTab('SERVICES')}
            className={`px-3 py-1 rounded font-medium transition-colors whitespace-nowrap ${
              activeTab === 'SERVICES'
                ? 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-accent-cyan)] border border-[var(--zorg-border-strong)]'
                : 'text-[var(--zorg-text-secondary)] hover:text-[var(--zorg-text-primary)] hover:bg-[var(--zorg-bg-surface)]'
            }`}
          >
            Services
          </button>
        </div>

        {/* Global summary metrics */}
        <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums shrink-0">
          <span className="text-[var(--zorg-accent-cyan)]">CPU: {totalCpu}%</span>
          <span className="text-[var(--zorg-accent-amber)]">Memory: {totalMemMb} MB</span>
        </div>
      </div>

      {/* Tab Contents */}
      {activeTab === 'PROCESSES' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="grid grid-cols-12 px-3 py-1.5 bg-[var(--zorg-bg-elevated)] border-b border-[var(--zorg-border-subtle)] text-[11px] font-semibold text-[var(--zorg-text-secondary)]">
            <div className="col-span-4">Name</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-1 text-right">PID</div>
            <div className="col-span-1 text-right">CPU</div>
            <div className="col-span-2 text-right">Memory</div>
            <div className="col-span-2 text-right">User</div>
          </div>

          {/* Process Rows */}
          <div className="flex-1 overflow-y-auto p-1 space-y-0.5 tabular-nums">
            {filtered.map((proc) => {
              const isSelected = selectedPid === proc.pid;
              return (
                <div
                  key={proc.pid}
                  data-testid={`process-${proc.name}`}
                  onClick={() => setSelectedPid(proc.pid)}
                  className={`grid grid-cols-12 items-center px-3 py-1 rounded cursor-pointer text-xs transition-colors ${
                    isSelected
                      ? 'bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-accent-cyan)] text-[var(--zorg-text-primary)]'
                      : 'hover:bg-[var(--zorg-bg-elevated)] text-[var(--zorg-text-primary)]'
                  }`}
                >
                  <div className="col-span-4 flex items-center gap-2 truncate font-medium">
                    <Activity className="w-3.5 h-3.5 text-[var(--zorg-accent-cyan)] shrink-0" />
                    <span className="truncate">{proc.name}</span>
                  </div>
                  <div className="col-span-2 text-[11px] text-[var(--zorg-accent-emerald)] flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                    Running
                  </div>
                  <div className="col-span-1 text-right text-[var(--zorg-text-muted)] font-mono text-[11px]">
                    {proc.pid}
                  </div>
                  <div className="col-span-1 text-right text-[var(--zorg-accent-cyan)] font-mono text-[11px]">
                    {proc.cpuPercentSimulated.toFixed(1)}%
                  </div>
                  <div className="col-span-2 text-right text-[var(--zorg-text-secondary)] font-mono text-[11px]">
                    {proc.memoryMbSimulated.toFixed(1)} MB
                  </div>
                  <div className="col-span-2 text-right text-[var(--zorg-text-muted)] text-[11px] truncate">
                    {proc.userName.split('\\').pop()}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Bar with End Task */}
          <div className="flex items-center justify-between px-3 py-2 bg-[var(--zorg-bg-elevated)] border-t border-[var(--zorg-border-subtle)] text-xs tabular-nums">
            <div className="text-[var(--zorg-text-secondary)] text-[11px]">
              {runningProcesses.length} processes running
            </div>
            {selectedPid && (
              <button
                type="button"
                onClick={() => handleEndTask(selectedPid)}
                className="flex items-center gap-1.5 px-3 py-1 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] border border-[var(--zorg-accent-rose)] text-[var(--zorg-accent-rose)] text-xs font-medium"
              >
                <Square className="w-3.5 h-3.5" />
                End Task
              </button>
            )}
          </div>
        </div>
      )}

      {activeTab === 'PERFORMANCE' && (
        <div className="flex-1 p-4 space-y-4 overflow-y-auto tabular-nums">
          <div className="p-3 bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] rounded">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--zorg-text-primary)] mb-2">
              <span className="flex items-center gap-1.5 text-[var(--zorg-accent-cyan)]">
                <Cpu className="w-4 h-4" /> CPU Utilization
              </span>
              <span className="font-mono">{totalCpu}%</span>
            </div>
            <div className="w-full h-3 bg-[var(--zorg-bg-surface)] rounded overflow-hidden border border-[var(--zorg-border-subtle)]">
              <div
                className="h-full bg-[var(--zorg-accent-cyan)] transition-all duration-300"
                style={{ width: `${Math.min(100, parseFloat(totalCpu) * 4)}%` }}
              />
            </div>
          </div>

          <div className="p-3 bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] rounded">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--zorg-text-primary)] mb-2">
              <span className="flex items-center gap-1.5 text-[var(--zorg-accent-amber)]">
                <HardDrive className="w-4 h-4" /> Memory Allocation
              </span>
              <span className="font-mono">{totalMemMb} MB / 16,384 MB</span>
            </div>
            <div className="w-full h-3 bg-[var(--zorg-bg-surface)] rounded overflow-hidden border border-[var(--zorg-border-subtle)]">
              <div
                className="h-full bg-[var(--zorg-accent-amber)] transition-all duration-300"
                style={{ width: `${(parseInt(totalMemMb) / 16384) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'USERS' && (
        <div className="flex-1 p-3 overflow-y-auto">
          <div className="text-xs font-semibold text-[var(--zorg-text-secondary)] mb-2">Active Logged-On Users</div>
          {(() => {
            const sess = desktop.getActiveSession();
            if (!sess.userName) {
              return <div className="text-xs text-[var(--zorg-text-muted)]">No interactive user sessions active.</div>;
            }
            return (
              <div className="p-2.5 rounded bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[var(--zorg-accent-cyan)]" />
                  <div>
                    <div className="font-semibold text-[var(--zorg-text-primary)]">{sess.userName}</div>
                    <div className="text-[10px] text-[var(--zorg-text-muted)] font-mono tabular-nums">Session ID: {sess.sessionId} · SID: {sess.userSid}</div>
                  </div>
                </div>
                <span className="text-[var(--zorg-accent-emerald)] font-semibold text-[11px]">
                  Active
                </span>
              </div>
            );
          })()}
        </div>
      )}

      {activeTab === 'SERVICES' && (
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {desktop.services.getAllServices().map((s) => (
            <div
              key={s.name}
              className="flex items-center justify-between px-2.5 py-1.5 rounded bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] text-xs"
            >
              <div className="truncate font-medium text-[var(--zorg-text-primary)]">{s.displayName} ({s.name})</div>
              <span
                className={`text-[10px] font-mono font-semibold ${s.status === 'RUNNING' ? 'text-[var(--zorg-accent-emerald)]' : 'text-[var(--zorg-text-muted)]'}`}
              >
                {s.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
