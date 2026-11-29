/**
 * OMEGA ULTRA REALITY — Accessible 2D Digital Twin Schematic View
 * 2D elevation diagram of RACK-01 and NEXORA HQ floorplan.
 * Provides complete accessible alternative to WebGL 3D rendering.
 */

import React from 'react';
import { useDigitalTwinStore } from '../../../engine/reality/digitalTwinStore';
import { Laptop } from 'lucide-react';

interface SchematicView2DProps {
  language: 'ar' | 'en';
}

export const SchematicView2D: React.FC<SchematicView2DProps> = ({ language }) => {
  const selectedDeviceId = useDigitalTwinStore((s) => s.selectedDeviceId);
  const selectDevice = useDigitalTwinStore((s) => s.selectDevice);
  const devices = useDigitalTwinStore((s) => s.devices);
  const racks = useDigitalTwinStore((s) => s.racks);

  const rack = racks['RACK-01'];

  // Map 42 units down to 1
  const rackUnits = Array.from({ length: 42 }, (_, i) => 42 - i);

  // Helper to find which device occupies a rack unit
  const getDeviceForRU = (ru: number) => {
    return Object.values(devices).find(
      (d) => d.rackUnitStart !== undefined && d.rackUnitHeight !== undefined &&
             ru >= d.rackUnitStart && ru < d.rackUnitStart + d.rackUnitHeight
    );
  };

  return (
    <div
      data-testid="digital-twin-2d-view"
      className="w-full h-full p-4 overflow-y-auto zorg-canvas flex flex-col md:flex-row gap-6 select-none"
    >
      {/* 1. RACK-01 42U Physical Elevation Diagram */}
      <div className="flex-1 min-w-0 w-full max-w-xl mx-auto flex flex-col">
        <div className="flex flex-wrap items-center justify-between mb-2 gap-2">
          <span className="text-xs font-bold font-mono text-[var(--zorg-text-primary)]">
            {language === 'ar' ? 'مخطط كابينة الخوادم (RACK-01)' : 'RACK-01 ELEVATION SCHEMATIC (42U)'}
          </span>
          <div dir="ltr" className="text-[11px] font-mono text-[var(--zorg-text-muted)] tabular-nums">
            LOAD: <span className="text-amber-500 font-bold">{((rack?.totalPowerWatts ?? 0) / 1000).toFixed(2)} kW</span> · TEMP:{' '}
            <span className="text-[var(--zorg-accent-cyan)] font-bold">{(rack?.temperatureCelsius ?? 20.5).toFixed(1)} °C</span>
          </div>
        </div>

        {/* The 42U Rack Frame Container */}
        <div className="p-3 zorg-surface rounded-xl border border-[var(--zorg-border-subtle)] space-y-1 font-mono">
          {rackUnits.map((ru) => {
            const dev = getDeviceForRU(ru);
            const isDeviceStart = dev && dev.rackUnitStart! + dev.rackUnitHeight! - 1 === ru;
            const isSelected = dev && selectedDeviceId === dev.id;
            const isOnline = dev ? dev.powerStatus === 'ONLINE' : false;

            if (dev && !isDeviceStart) {
              return null;
            }

            if (dev) {
              const heightClass = dev.rackUnitHeight === 2 ? 'h-16' : 'h-8';
              return (
                <div
                  key={ru}
                  role="button"
                  tabIndex={0}
                  onClick={() => selectDevice(dev.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      selectDevice(dev.id);
                    }
                  }}
                  className={`w-full ${heightClass} px-3 rounded-md flex items-center justify-between cursor-pointer transition-colors border ${
                    isSelected
                      ? 'bg-cyan-500/15 border-cyan-500'
                      : 'bg-[var(--zorg-bg-elevated)] border-[var(--zorg-border-subtle)] hover:border-[var(--zorg-border-strong)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-[10px] text-[var(--zorg-text-muted)] font-bold w-6 shrink-0 tabular-nums">
                      U{dev.rackUnitStart}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        isOnline ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-[var(--zorg-text-primary)] truncate">{dev.id}</div>
                      <div className="text-[9px] text-[var(--zorg-text-muted)] truncate">{dev.model}</div>
                    </div>
                  </div>

                  <div dir="ltr" className="flex items-center gap-3 shrink-0 text-[10px] tabular-nums">
                    <span className="text-[var(--zorg-text-secondary)]">{dev.powerWatts} W</span>
                    <span
                      className={`text-[9px] font-bold ${
                        isOnline ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                      }`}
                    >
                      {isOnline ? 'ONLINE' : 'OFFLINE'}
                    </span>
                  </div>
                </div>
              );
            }

            // Unused blanking panel
            return (
              <div
                key={ru}
                className="w-full h-4 px-3 rounded bg-[var(--zorg-bg-canvas)] border border-[var(--zorg-border-subtle)] flex items-center justify-between opacity-55"
              >
                <span className="text-[8px] text-[var(--zorg-text-muted)] font-mono tabular-nums">U{ru}</span>
                <span className="text-[8px] text-[var(--zorg-text-muted)] font-mono">BLANKING PANEL</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Office & Building 2D Floor Plan Overview */}
      <div className="w-full md:w-80 flex flex-col space-y-4">
        <div className="text-xs font-bold font-mono text-[var(--zorg-text-primary)]">
          {language === 'ar' ? 'مخطط غرف المقر' : 'NEXORA HQ ROOM SCHEMATIC'}
        </div>

        {/* Server Room Box */}
        <div className="p-3.5 rounded-xl zorg-card space-y-2">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="font-bold text-[var(--zorg-accent-cyan)]">ROOM 101: SERVER ROOM</span>
            <span className="text-[10px] text-[var(--zorg-text-muted)]">ZONE A</span>
          </div>
          <p className="text-[11px] text-[var(--zorg-text-secondary)] leading-relaxed">
            {language === 'ar'
              ? 'تحتوي على كابينة الخوادم الرئيسية RACK-01 وجدار الحماية ومبدل التوزيع ومتحكم النطاق DC01 وخادم الملفات FILE01.'
              : 'Houses RACK-01 core infrastructure: DC01, FILE01, Core Switch, Perimeter Firewall, and UPS units.'}
          </p>
        </div>

        {/* Finance Department Box */}
        <div className="p-3.5 rounded-xl zorg-card space-y-2">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="font-bold text-indigo-500 dark:text-indigo-300">ROOM 204: FINANCE OFFICE</span>
            <span className="text-[10px] text-[var(--zorg-text-muted)]">ZONE B</span>
          </div>
          <p className="text-[11px] text-[var(--zorg-text-secondary)] leading-relaxed">
            {language === 'ar'
              ? 'مكتب إدارة الحسابات المالية. يحتوي على محطة العمل FIN-WS01 الخاصة بالمسؤولة المالية Sara.'
              : 'Finance leadership office. Houses FIN-WS01 workstation assigned to Sara with active Kerberos session.'}
          </p>
          <button
            type="button"
            onClick={() => selectDevice('FIN-WS01')}
            className={`w-full py-2 px-3 rounded-lg text-xs font-mono font-bold flex items-center justify-between border transition-colors cursor-pointer ${
              selectedDeviceId === 'FIN-WS01'
                ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-400'
                : 'bg-[var(--zorg-bg-elevated)] border-[var(--zorg-border-subtle)] text-[var(--zorg-text-primary)] hover:border-[var(--zorg-border-strong)]'
            }`}
          >
            <span>INSPECT FIN-WS01</span>
            <Laptop className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
          </button>
        </div>
      </div>
    </div>
  );
};
