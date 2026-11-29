/**
 * OMEGA ULTRA REALITY V1.0 — Enterprise Digital Twin Cyber Range
 * Realistic 3D WebGL / 2D Accessible physical infrastructure synchronized with RealityEngine.
 */

import React, { useEffect, Suspense } from 'react';
import { useSimulationStore } from '../../stores/simulationStore';
import { useDigitalTwinStore } from '../../engine/reality/digitalTwinStore';
import { DeviceNavigator } from './twin/DeviceNavigator';
import { DeviceInspector } from './twin/DeviceInspector';
import { SchematicView2D } from './twin/SchematicView2D';
import { CameraViewMode } from '../../engine/reality/digitalTwinTypes';
import { globalSoundRealityEngine } from '../../engine/reality/SoundRealityEngine';

// Lazy-loaded heavy 3D WebGL and Windows VM console sub-trees
const DigitalTwinCanvas = React.lazy(() =>
  import('./twin/DigitalTwinCanvas').then((m) => ({ default: m.DigitalTwinCanvas }))
);
const VirtualMachineConsole = React.lazy(() =>
  import('./twin/VirtualMachineConsole').then((m) => ({ default: m.VirtualMachineConsole }))
);
import {
  Building,
  Server,
  Laptop,
  Monitor,
  Volume2,
  VolumeX,
  Shield,
  Box,
} from 'lucide-react';
import { LabShellBar } from '../ui/LabShellBar';

export const CyberRange: React.FC = () => {
  const language = useSimulationStore((s) => s.language);
  const clockStatus = useSimulationStore((s) => s.clockStatus);
  const virtualTime = useSimulationStore((s) => s.virtualTime);

  const cameraMode = useDigitalTwinStore((s) => s.cameraMode);
  const setCameraMode = useDigitalTwinStore((s) => s.setCameraMode);
  const renderMode = useDigitalTwinStore((s) => s.renderMode);
  const setRenderMode = useDigitalTwinStore((s) => s.setRenderMode);
  const ambientNoiseMuted = useDigitalTwinStore((s) => s.ambientNoiseMuted);
  const setAmbientNoiseMuted = useDigitalTwinStore((s) => s.setAmbientNoiseMuted);
  const syncWithRealityEngine = useDigitalTwinStore((s) => s.syncWithRealityEngine);
  const racks = useDigitalTwinStore((s) => s.racks);
  const devices = useDigitalTwinStore((s) => s.devices);

  const rack01 = racks['RACK-01'];
  const dc01 = devices['DC01'];
  const coreSw = devices['CORE-SW01'];
  const totalPowerWatts = rack01?.totalPowerWatts ?? 0;
  const temperatureCelsius = rack01?.temperatureCelsius ?? 20.5;
  const upPortsCount = coreSw?.ports ? coreSw.ports.filter((p) => p.linkState === 'UP').length : 0;

  // Sync state on mount
  useEffect(() => {
    syncWithRealityEngine();
  }, [syncWithRealityEngine]);

  // Synchronize server room ventilation acoustics
  useEffect(() => {
    globalSoundRealityEngine.setAmbientMuted(ambientNoiseMuted);
  }, [ambientNoiseMuted]);

  // Keyboard navigation shortcuts (1: Building, 2: Server Room, 3: Rack-01, 4: Workstation)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) {
        return;
      }
      if (e.key === '1') setCameraMode('building');
      if (e.key === '2') setCameraMode('room');
      if (e.key === '3') setCameraMode('rack');
      if (e.key === '4') setCameraMode('rack-rear');
      if (e.key === '5') setCameraMode('workstation');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setCameraMode]);

  const cameraButtons: { id: CameraViewMode; labelEn: string; labelAr: string; icon: any }[] = [
    { id: 'building', labelEn: 'HQ', labelAr: 'المقر', icon: Building },
    { id: 'room', labelEn: 'Server Room', labelAr: 'الخوادم', icon: Server },
    { id: 'rack', labelEn: 'Rack Front', labelAr: 'الكابينة', icon: Box },
    { id: 'rack-rear', labelEn: 'Rack Rear', labelAr: 'الخلفية', icon: Box },
    { id: 'workstation', labelEn: 'Workstation', labelAr: 'محطة العمل', icon: Laptop },
  ];

  return (
    <div
      data-testid="cyber-range-root"
      className="flex-1 flex flex-col h-full zorg-canvas overflow-hidden font-sans select-none"
    >
      <LabShellBar
        title={language === 'ar' ? 'التوأم الرقمي المؤسسي' : 'ENTERPRISE DIGITAL TWIN'}
        icon={Shield}
        centerSlot={
          <div className="hidden lg:flex items-center gap-0.5 p-0.5 bg-[var(--zorg-bg-canvas)] rounded-lg border border-[var(--zorg-border-subtle)]">
            {cameraButtons.map((btn) => {
              const isActive = cameraMode === btn.id;
              const Icon = btn.icon;
              return (
                <button
                  key={btn.id}
                  onClick={() => setCameraMode(btn.id)}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-cyan-600 text-white'
                      : 'text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)] hover:bg-[var(--zorg-bg-elevated)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{language === 'ar' ? btn.labelAr : btn.labelEn}</span>
                </button>
              );
            })}
          </div>
        }
        rightSlot={
          <div className="flex items-center gap-1.5">
            <div className="flex items-center p-0.5 bg-[var(--zorg-bg-canvas)] rounded-lg border border-[var(--zorg-border-subtle)]">
              <button
                data-testid="digital-twin-mode-3d"
                onClick={() => setRenderMode('3d-webgl')}
                className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  renderMode === '3d-webgl'
                    ? 'bg-cyan-600 text-white'
                    : 'text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)]'
                }`}
              >
                3D WebGL
              </button>
              <button
                data-testid="digital-twin-mode-vm-console"
                onClick={() => setRenderMode('vm-console')}
                className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                  renderMode === 'vm-console'
                    ? 'bg-cyan-600 text-white'
                    : 'text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)]'
                }`}
                title={language === 'ar' ? 'وحدة التحكم الافتراضية بنظام التشغيل' : 'Virtual Machine OS Console'}
              >
                <Monitor className="w-3 h-3 shrink-0" />
                <span>{language === 'ar' ? 'RDP' : 'VM RDP'}</span>
              </button>
              <button
                data-testid="digital-twin-mode-2d"
                onClick={() => setRenderMode('2d-schematic')}
                className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  renderMode === '2d-schematic'
                    ? 'bg-cyan-600 text-white'
                    : 'text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)]'
                }`}
              >
                2D Schematic
              </button>
            </div>

            <button
              onClick={() => setAmbientNoiseMuted(!ambientNoiseMuted)}
              title={ambientNoiseMuted ? 'Unmute Ambient Sound' : 'Mute Ambient Sound'}
              className="w-7 h-7 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] flex items-center justify-center text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)] transition-colors cursor-pointer shrink-0"
            >
              {ambientNoiseMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-400" />}
            </button>
          </div>
        }
      />

      {/* Main 3-Column Content Layout */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left: Device & Location Tree Navigator */}
        <DeviceNavigator language={language} />

        {/* Center: 3D WebGL Canvas, VM Console (RDP), or 2D Accessible Schematic */}
        <div className="flex-1 h-full relative overflow-hidden zorg-canvas z-0">
          {renderMode === '3d-webgl' ? (
            <Suspense
              fallback={
                <div className="w-full h-full flex flex-col items-center justify-center zorg-canvas text-[var(--zorg-text-muted)] gap-3 select-none">
                  <div className="w-7 h-7 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin" />
                  <span className="text-xs font-mono">
                    {language === 'ar' ? 'جارٍ تهيئة المشهد ثلاثي الأبعاد...' : 'Initializing 3D Digital Twin...'}
                  </span>
                </div>
              }
            >
              <DigitalTwinCanvas />
            </Suspense>
          ) : renderMode === 'vm-console' ? (
            <Suspense
              fallback={
                <div className="w-full h-full flex flex-col items-center justify-center zorg-canvas text-[var(--zorg-text-muted)] gap-3 select-none">
                  <div className="w-7 h-7 rounded-full border-2 border-purple-500/30 border-t-purple-400 animate-spin" />
                  <span className="text-xs font-mono">
                    {language === 'ar' ? 'جارٍ تحميل وحدة التحكم...' : 'Loading VM Console...'}
                  </span>
                </div>
              }
            >
              <VirtualMachineConsole language={language} />
            </Suspense>
          ) : (
            <SchematicView2D language={language} />
          )}

          {/* Controls helper HUD overlay */}
          {renderMode === '3d-webgl' && (
            <div className="absolute bottom-3 left-3 rtl:left-auto rtl:right-3 p-2.5 rounded-lg bg-[var(--zorg-bg-surface)]/90 backdrop-blur border border-[var(--zorg-border-subtle)] text-[10px] font-mono text-[var(--zorg-text-muted)] pointer-events-none space-y-0.5 hidden sm:block">
              <div>• Click device in 3D to inspect</div>
              <div>• Drag to orbit | Scroll to zoom</div>
              <div>• Press 1: HQ | 2: Room | 3: Rack | 4: Desk</div>
            </div>
          )}
        </div>

        {/* Right: Live Device Inspector */}
        <DeviceInspector language={language} />
      </div>

      {/* Bottom Telemetry & Status Bar */}
      <div className="h-7 border-t border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-surface)] px-4 flex items-center justify-between text-[10px] font-mono text-[var(--zorg-text-muted)] shrink-0 tabular-nums">
        <div className="flex items-center gap-4">
          <span className="text-[var(--zorg-text-secondary)] font-semibold">NEXORA HEADQUARTERS</span>
          <div className="hidden md:flex items-center gap-3">
            <span>
              RACK-01:{' '}
              <strong className={rack01?.pduOnline ? 'text-[var(--zorg-text-primary)]' : 'text-rose-500'}>
                {rack01?.pduOnline ? '42U ACTIVE' : '42U OFFLINE'}
              </strong>
            </span>
            <span>
              DC01:{' '}
              <strong className={dc01?.powerStatus === 'ONLINE' ? 'text-[var(--zorg-text-primary)]' : 'text-rose-500'}>
                {dc01?.powerStatus === 'ONLINE' ? 'ONLINE (10.10.10.10)' : 'OFFLINE'}
              </strong>
            </span>
            <span>
              CORE-SW01:{' '}
              <strong className={upPortsCount > 0 ? 'text-emerald-500' : 'text-rose-500'}>
                {upPortsCount}-PORT UP
              </strong>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <span>CLOCK:</span>
            <span className={clockStatus === 'running' ? 'text-emerald-500 font-bold' : 'text-amber-500 font-bold'}>
              {clockStatus.toUpperCase()}
            </span>
          </div>
          <div>
            POWER: <strong className="text-amber-500">{(totalPowerWatts / 1000).toFixed(2)} kW</strong>
          </div>
          <div>
            TEMP: <strong className="text-[var(--zorg-accent-cyan)]">{temperatureCelsius.toFixed(1)} °C</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
