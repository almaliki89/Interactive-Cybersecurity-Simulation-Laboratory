/**
 * OMEGA ULTRA REALITY V1.4 — Windows Services Console UI (services.msc)
 * High-fidelity Windows Services Management Console.
 * Allows starting, stopping, and restarting services, with live system consequences.
 */

import React, { useState } from 'react';
import {
  Cog,
  Play,
  Square,
  RotateCcw,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Pause,
  Info,
} from 'lucide-react';
import { WindowsDesktopEngine } from '../../../engine/reality/windows/WindowsDesktopEngine';
import { WindowsService } from '../../../engine/reality/windows/types';

interface ServicesConsoleProps {
  desktop: WindowsDesktopEngine;
}

export const ServicesConsole: React.FC<ServicesConsoleProps> = ({ desktop }) => {
  const [services, setServices] = useState<WindowsService[]>(desktop.services.getAllServices());
  const [selectedService, setSelectedService] = useState<WindowsService | null>(
    desktop.services.getService('LanmanServer') || services[0] || null
  );
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const refreshList = () => {
    const updated = desktop.services.getAllServices();
    setServices(updated);
    if (selectedService) {
      const refreshed = desktop.services.getService(selectedService.name);
      if (refreshed) setSelectedService(refreshed);
    }
  };

  const handleStart = (name: string) => {
    desktop.services.startService(name);
    refreshList();
  };

  const handleStop = (name: string) => {
    desktop.services.stopService(name);
    refreshList();
  };

  const handleRestart = (name: string) => {
    desktop.services.restartService(name);
    refreshList();
  };

  const filtered = services.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      s.displayName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      s.description.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesStatus =
      statusFilter === 'ALL' || s.status.toUpperCase() === statusFilter.toUpperCase();
    return matchesSearch && matchesStatus;
  });

  return (
    <div
      dir="ltr"
      data-testid="services-console"
      className="flex flex-col h-full bg-[var(--zorg-bg-surface)] text-[var(--zorg-text-primary)] font-sans select-none text-left tabular-nums"
    >
      {/* Top Action Ribbon */}
      <div className="flex flex-wrap items-center justify-between px-3 py-2 bg-[var(--zorg-bg-elevated)] border-b border-[var(--zorg-border-subtle)] gap-3">
        <div className="flex items-center gap-2">
          {selectedService && (
            <>
              <button
                type="button"
                data-testid={`service-action-start-${selectedService.name}`}
                onClick={() => handleStart(selectedService.name)}
                disabled={selectedService.status === 'RUNNING'}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] border border-[var(--zorg-accent-emerald)] text-[var(--zorg-accent-emerald)] text-xs disabled:opacity-30 disabled:pointer-events-none font-medium"
                title="Start Service"
              >
                <Play className="w-3.5 h-3.5" />
                Start
              </button>
              <button
                type="button"
                data-testid={`service-action-stop-${selectedService.name}`}
                onClick={() => handleStop(selectedService.name)}
                disabled={selectedService.status === 'STOPPED'}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] border border-[var(--zorg-accent-rose)] text-[var(--zorg-accent-rose)] text-xs disabled:opacity-30 disabled:pointer-events-none font-medium"
                title="Stop Service"
              >
                <Square className="w-3.5 h-3.5" />
                Stop
              </button>
              <button
                type="button"
                onClick={() => handleRestart(selectedService.name)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] border border-[var(--zorg-border-subtle)] text-[var(--zorg-text-primary)] text-xs font-medium"
                title="Restart Service"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[var(--zorg-accent-cyan)]" />
                Restart
              </button>
            </>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] rounded px-2.5 py-1 text-xs w-44">
            <Search className="w-3.5 h-3.5 text-[var(--zorg-text-muted)] mr-1.5" />
            <input
              type="text"
              placeholder="Search services..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full bg-transparent outline-none text-[var(--zorg-text-primary)] placeholder:text-[var(--zorg-text-muted)] text-xs"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] rounded px-2 py-1 text-xs text-[var(--zorg-text-primary)] outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="RUNNING">Running</option>
            <option value="STOPPED">Stopped</option>
          </select>
        </div>
      </div>

      {/* Main Split Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Table list */}
        <div className="flex-1 flex flex-col overflow-hidden border-r border-[var(--zorg-border-subtle)]">
          <div className="grid grid-cols-12 px-3 py-1.5 bg-[var(--zorg-bg-elevated)] border-b border-[var(--zorg-border-subtle)] text-[11px] font-semibold text-[var(--zorg-text-muted)]">
            <div className="col-span-5">Name</div>
            <div className="col-span-3">Status</div>
            <div className="col-span-2">Startup Type</div>
            <div className="col-span-2">Log On As</div>
          </div>

          <div className="flex-1 overflow-y-auto p-1 space-y-0.5">
            {filtered.map((s) => {
              const isSelected = selectedService?.name === s.name;
              return (
                <div
                  key={s.name}
                  data-testid={`service-${s.name}`}
                  onClick={() => setSelectedService(s)}
                  className={`grid grid-cols-12 items-center px-3 py-1.5 rounded cursor-pointer text-xs transition-colors ${
                    isSelected
                      ? 'bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-accent-cyan)] text-[var(--zorg-text-primary)]'
                      : 'hover:bg-[var(--zorg-bg-elevated)] text-[var(--zorg-text-primary)]'
                  }`}
                >
                  <div className="col-span-5 flex items-center gap-2 truncate">
                    <Cog className={`w-4 h-4 shrink-0 ${s.status === 'RUNNING' ? 'text-[var(--zorg-accent-cyan)]' : 'text-[var(--zorg-text-muted)]'}`} />
                    <span className="truncate font-medium">{s.displayName}</span>
                  </div>
                  <div
                    className="col-span-3 flex items-center gap-1.5 text-[11px]"
                    data-testid={`service-status-${s.name}`}
                    data-state={s.status}
                  >
                    {s.status === 'RUNNING' ? (
                      <span className="flex items-center gap-1 text-[var(--zorg-accent-emerald)] font-medium">
                        <CheckCircle2 className="w-3 h-3" />
                        Running
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[var(--zorg-text-muted)]">
                        <Square className="w-2.5 h-2.5" />
                        Stopped
                      </span>
                    )}
                  </div>
                  <div className="col-span-2 text-[var(--zorg-text-secondary)] text-[11px] capitalize">
                    {s.startupType.toLowerCase()}
                  </div>
                  <div className="col-span-2 text-[var(--zorg-text-muted)] text-[11px] truncate">
                    {s.serviceAccount}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Service Details Pane */}
        {selectedService && (
          <div className="w-80 bg-[var(--zorg-bg-elevated)] p-3 flex flex-col text-xs overflow-y-auto shrink-0">
            <div className="flex items-center gap-2 pb-2 border-b border-[var(--zorg-border-subtle)]">
              <Cog className="w-5 h-5 text-[var(--zorg-accent-cyan)] shrink-0" />
              <div className="min-w-0">
                <div className="font-semibold text-[var(--zorg-text-primary)] truncate">{selectedService.displayName}</div>
                <div className="text-[10px] text-[var(--zorg-text-muted)] font-mono truncate">Service name: {selectedService.name}</div>
              </div>
            </div>

            <div className="py-2.5 space-y-2 text-xs border-b border-[var(--zorg-border-subtle)]">
              <div>
                <div className="text-[10px] font-semibold text-[var(--zorg-text-muted)]">Status</div>
                <div
                  className="mt-0.5 flex items-center gap-1.5"
                  data-testid={`service-detail-status-${selectedService.name}`}
                  data-state={selectedService.status}
                >
                  {selectedService.status === 'RUNNING' ? (
                    <span className="px-2 py-0.5 rounded bg-[var(--zorg-bg-surface)] border border-[var(--zorg-accent-emerald)] text-[var(--zorg-accent-emerald)] font-medium">
                      RUNNING (PID: {selectedService.pid || 'N/A'})
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] text-[var(--zorg-text-muted)]">
                      STOPPED
                    </span>
                  )}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-semibold text-[var(--zorg-text-muted)]">Description</div>
                <div className="mt-0.5 text-[var(--zorg-text-secondary)] text-[11px] leading-relaxed">
                  {selectedService.description}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-semibold text-[var(--zorg-text-muted)]">Path to executable</div>
                <div className="mt-0.5 text-[11px] font-mono text-[var(--zorg-text-secondary)] bg-[var(--zorg-bg-surface)] p-1.5 rounded border border-[var(--zorg-border-subtle)] break-all">
                  {selectedService.binaryPath}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-semibold text-[var(--zorg-text-muted)]">Dependencies</div>
                <div className="mt-0.5 text-[11px] text-[var(--zorg-text-secondary)]">
                  {selectedService.dependencies.length > 0 ? (
                    <div className="space-y-1">
                      {selectedService.dependencies.map((dep) => (
                        <div key={dep} className="px-1.5 py-0.5 bg-[var(--zorg-bg-surface)] rounded border border-[var(--zorg-border-subtle)]">
                          {dep}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-[var(--zorg-text-muted)]">No dependencies</span>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-2 text-[10px] text-[var(--zorg-text-muted)]">
              Changes to service state immediately affect network capabilities and generate Windows Security / System Event Logs.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
