/**
 * OMEGA ULTRA REALITY — Device Live Inspector
 * Deep hardware inspection and real-time synchronization with RealityEngine state.
 */

import React, { useState } from 'react';
import { useDigitalTwinStore } from '../../../engine/reality/digitalTwinStore';
import { globalRealityEngine } from '../../../engine/reality/RealityEngine';
import { globalNetworkEngine } from '../../../engine/reality/network/NetworkEngine';
import { KerberosInspector } from './KerberosInspector';
import { ActiveDirectoryConsole } from './ActiveDirectoryConsole';
import { Dc01Inspector } from './Dc01Inspector';
import { WindowsDesktop } from './WindowsDesktop';
import { GroupPolicyConsole } from './GroupPolicyConsole';
import { ResultantSetOfPolicy } from './ResultantSetOfPolicy';
import { globalSoundRealityEngine } from '../../../engine/reality/SoundRealityEngine';
import {
  Power,
  Cpu,
  Layers,
  Activity,
  Terminal,
  FileText,
  Shield,
  Network,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Server,
  X,
  Play,
  Share2,
  FolderLock,
  Globe,
  Users,
  Monitor,
  Maximize2,
} from 'lucide-react';

type InspectorTab =
  | 'desktop'
  | 'system'
  | 'sessions'
  | 'processes'
  | 'network'
  | 'ports'
  | 'logs'
  | 'kerberos'
  | 'ad'
  | 'dc01'
  | 'gpo'
  | 'rsop';

interface DeviceInspectorProps {
  language: 'ar' | 'en';
}

export const DeviceInspector: React.FC<DeviceInspectorProps> = ({ language }) => {
  const selectedDeviceId = useDigitalTwinStore((s) => s.selectedDeviceId);
  const selectedCableId = useDigitalTwinStore((s) => s.selectedCableId);
  const devices = useDigitalTwinStore((s) => s.devices);
  const cables = useDigitalTwinStore((s) => s.cables);
  const toggleDevicePower = useDigitalTwinStore((s) => s.toggleDevicePower);
  const disconnectCable = useDigitalTwinStore((s) => s.disconnectCable);
  const connectCable = useDigitalTwinStore((s) => s.connectCable);
  const selectCable = useDigitalTwinStore((s) => s.selectCable);
  const selectDevice = useDigitalTwinStore((s) => s.selectDevice);
  const isInspectingPort = useDigitalTwinStore((s) => s.isInspectingPort);
  const selectPort = useDigitalTwinStore((s) => s.selectPort);

  const [activeTab, setActiveTab] = useState<InspectorTab>('network');
  const [cliInput, setCliInput] = useState<string>('nslookup FILE01');
  const [cliOutput, setCliOutput] = useState<string>('');
  const [smbShareTestResult, setSmbShareTestResult] = useState<string | null>(null);
  const [smbAccessResult, setSmbAccessResult] = useState<any | null>(null);

  const [logonUsername, setLogonUsername] = useState<string>('sara.finance');
  const [logonPassword, setLogonPassword] = useState<string>('P@ssword123!');
  const [logonError, setLogonResultError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  const handleWorkstationLogon = (user: string, pass: string) => {
    setLogonResultError(null);
    const res = globalRealityEngine.attemptLogon({
      targetHost: selectedDeviceId!,
      userName: user,
      password: pass,
      logonType: 'Interactive',
    });
    if (!res.success) {
      setLogonResultError(res.failureReason || 'BAD_PASSWORD');
    } else {
      setLogonResultError(null);
    }
    setRefreshKey((prev) => prev + 1);
  };

  const handleWorkstationLogoff = (sessId: number) => {
    globalRealityEngine.logoffSession(selectedDeviceId!, sessId);
    setLogonResultError(null);
    setRefreshKey((prev) => prev + 1);
  };

  const handleRunCommand = (cmdToRun?: string) => {
    const cmd = cmdToRun || cliInput;
    if (!cmd.trim() || !selectedDeviceId) return;
    const out = globalNetworkEngine.executeCommand(selectedDeviceId, cmd);
    setCliOutput(out);
  };

  const handleTestSmbShare = (shareName: string, user: string = 'sara.finance') => {
    const clientHost = selectedDeviceId === 'FILE01' ? 'FIN-WS01' : selectedDeviceId;
    if (!clientHost) return;
    const res = globalNetworkEngine.accessSmbShare({
      sourceDeviceId: clientHost,
      serverHostname: 'FILE01',
      shareName,
      userName: user,
    });
    setSmbAccessResult(res);
    if (res.success) {
      setSmbShareTestResult(`✅ Connected to \\\\FILE01\\${shareName} as ${user} (${res.latencyMs}ms)`);
    } else {
      setSmbShareTestResult(`❌ Failed to connect to \\\\FILE01\\${shareName}: ${res.error} (${res.errorDetails})`);
    }
  };

  // If a cable is specifically selected
  if (selectedCableId && !selectedDeviceId) {
    const cable = cables[selectedCableId];
    if (cable) {
      const isConnected = cable.status === 'CONNECTED';
      return (
        <div className="w-96 max-w-full h-full bg-[var(--zorg-bg-surface)] border-l rtl:border-l-0 rtl:border-r border-[var(--zorg-border-subtle)] flex flex-col select-none overflow-hidden relative z-10 shrink-0" data-testid="cable-inspector">
          <div className="p-3.5 border-b border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-[var(--zorg-accent-emerald)]' : 'bg-[var(--zorg-accent-rose)]'}`} />
              <span className="text-xs font-bold font-mono text-[var(--zorg-text-primary)]">{cable.id}</span>
              <span className="text-[10px] font-mono text-[var(--zorg-accent-cyan)]">
                {cable.type}
              </span>
            </div>
            <button type="button" onClick={() => selectCable(null)} className="text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)]">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-4 flex-1 overflow-y-auto font-mono text-xs tabular-nums">
            <div className="p-3 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] space-y-2">
              <div className="text-[11px] text-[var(--zorg-text-muted)] font-bold">Physical Cable Properties</div>
              <div className="flex justify-between text-[var(--zorg-text-secondary)]">
                <span className="text-[var(--zorg-text-muted)]">Source:</span>
                <span className="text-[var(--zorg-text-primary)] font-bold">{cable.sourcePort}</span>
              </div>
              <div className="flex justify-between text-[var(--zorg-text-secondary)]">
                <span className="text-[var(--zorg-text-muted)]">Destination:</span>
                <span className="text-[var(--zorg-text-primary)] font-bold">{cable.targetPort}</span>
              </div>
              <div className="flex justify-between text-[var(--zorg-text-secondary)]">
                <span className="text-[var(--zorg-text-muted)]">Length:</span>
                <span>{cable.lengthMeters} m</span>
              </div>
              <div className="flex justify-between text-[var(--zorg-text-secondary)]">
                <span className="text-[var(--zorg-text-muted)]">Link Speed:</span>
                <span className="text-[var(--zorg-accent-emerald)]">{cable.linkSpeedMbps.toLocaleString()} Mbps</span>
              </div>
              <div className="flex justify-between text-[var(--zorg-text-secondary)]">
                <span className="text-[var(--zorg-text-muted)]">Status:</span>
                <span className={`font-bold ${isConnected ? 'text-[var(--zorg-accent-emerald)]' : 'text-[var(--zorg-accent-rose)]'}`}>
                  {cable.status}
                </span>
              </div>
            </div>

            {/* Interactive Physical Unplug / Plug Control */}
            <div className="p-3 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] space-y-2">
              <div className="text-[11px] text-[var(--zorg-text-muted)] font-bold">Cable Interaction</div>
              <p className="text-[11px] text-[var(--zorg-text-secondary)] font-sans leading-relaxed">
                {language === 'ar'
                  ? 'فصل الكابل يقطع الاتصال الفيزيائي فوراً ويسقط إشارة المنفذ في المبدل والواجهة.'
                  : 'Disconnecting the physical cable drops the link layer state down immediately across both device endpoints.'}
              </p>
              <button
                type="button"
                data-testid={isConnected ? "cable-disconnect-btn" : "cable-reconnect-btn"}
                onClick={() => {
                  globalSoundRealityEngine.playCableSnap(!isConnected);
                  if (isConnected) disconnectCable(cable.id);
                  else connectCable(cable.id);
                }}
                className={`w-full py-2 px-3 rounded text-xs font-bold transition-colors border ${
                  isConnected
                    ? 'bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] text-[var(--zorg-accent-rose)] border-[var(--zorg-accent-rose)]'
                    : 'bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] text-[var(--zorg-accent-emerald)] border-[var(--zorg-accent-emerald)]'
                }`}
              >
                {isConnected
                  ? (language === 'ar' ? 'فصل الكابل فيزيائياً (Disconnect Cable)' : 'Disconnect Cable')
                  : (language === 'ar' ? 'إعادة توصيل الكابل (Plug In Cable)' : 'Connect Cable')}
              </button>
            </div>

            {/* Quick jump to endpoints */}
            <div className="space-y-1.5 pt-2 border-t border-[var(--zorg-border-subtle)]">
              <div className="text-[11px] text-[var(--zorg-text-muted)]">Endpoints</div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => selectDevice(cable.sourceDeviceId)}
                  className="flex-1 p-2 rounded bg-[var(--zorg-bg-elevated)] hover:bg-[var(--zorg-bg-canvas)] text-[11px] text-left text-[var(--zorg-accent-cyan)] border border-[var(--zorg-border-subtle)]"
                >
                  Inspect {cable.sourceDeviceId}
                </button>
                <button
                  type="button"
                  onClick={() => selectDevice(cable.targetDeviceId)}
                  className="flex-1 p-2 rounded bg-[var(--zorg-bg-elevated)] hover:bg-[var(--zorg-bg-canvas)] text-[11px] text-left text-[var(--zorg-accent-cyan)] border border-[var(--zorg-border-subtle)]"
                >
                  Inspect {cable.targetDeviceId}
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }
  }

  if (!selectedDeviceId) {
    return (
      <div className="w-96 max-w-full h-full bg-[var(--zorg-bg-surface)] border-l rtl:border-l-0 rtl:border-r border-[var(--zorg-border-subtle)] p-6 flex flex-col items-center justify-center text-center select-none text-[var(--zorg-text-muted)] relative z-10 shrink-0">
        <Server className="w-10 h-10 mb-3 text-[var(--zorg-text-muted)]" />
        <div className="text-sm font-semibold text-[var(--zorg-text-primary)]">
          {language === 'ar' ? 'لم يتم تحديد أي جهاز' : 'No Device Selected'}
        </div>
        <p className="text-xs text-[var(--zorg-text-secondary)] mt-1 max-w-xs">
          {language === 'ar'
            ? 'انقر على أي خادم أو مبدل أو جدار حماية أو محطة عمل في المشهد ثلاثي الأبعاد أو شجرة الأجهزة لمعاينته.'
            : 'Click on any server, switch, firewall, or workstation in the 3D scene or device tree to inspect.'}
        </p>
      </div>
    );
  }

  const device = devices[selectedDeviceId];
  if (!device) return null;

  const isOnline = device.powerStatus === 'ONLINE';

  // Read synchronized RealityEngine state if machine exists
  const realityMachine = device.realityMachineId
    ? globalRealityEngine.registry.getMachine(device.realityMachineId)
    : undefined;

  const processes = realityMachine ? realityMachine.getProcesses() : [];
  const sessions = realityMachine ? realityMachine.getSessions() : [];
  const sockets = realityMachine ? realityMachine.getSockets() : [];
  const eventLogs = realityMachine ? realityMachine.getEventLogs() : [];

  const isExpandedTab =
    activeTab === 'desktop' ||
    activeTab === 'gpo' ||
    activeTab === 'ad' ||
    activeTab === 'rsop';

  return (
    <div
      className={`${
        isExpandedTab ? 'w-[720px] max-w-[85vw]' : 'w-96 max-w-full'
      } h-full bg-[var(--zorg-bg-surface)] border-l rtl:border-l-0 rtl:border-r border-[var(--zorg-border-subtle)] flex flex-col select-none overflow-hidden relative z-10 shrink-0 transition-all duration-150`}
      data-testid={`device-inspector-${selectedDeviceId}`}
    >
      {/* Device Header */}
      <div className="p-3.5 border-b border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  isOnline ? 'bg-[var(--zorg-accent-emerald)]' : 'bg-[var(--zorg-accent-rose)]'
                }`}
              />
              <span className="text-xs font-bold font-mono text-[var(--zorg-text-primary)] truncate">
                {device.id}
              </span>
              <span className="text-[10px] font-mono text-[var(--zorg-text-muted)]">
                · {device.category.toUpperCase()}
              </span>
            </div>
            <div className="text-[11px] text-[var(--zorg-text-secondary)] truncate mt-0.5">{device.name}</div>
          </div>

          {/* Power Button */}
          <button
            type="button"
            onClick={() => {
              if (!isOnline) globalSoundRealityEngine.playPostBeep();
              toggleDevicePower(device.id);
            }}
            className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold flex items-center gap-1.5 transition-colors border ${
              isOnline
                ? 'bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] text-[var(--zorg-accent-rose)] border-[var(--zorg-accent-rose)]'
                : 'bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] text-[var(--zorg-accent-emerald)] border-[var(--zorg-accent-emerald)]'
            }`}
          >
            <Power className="w-3 h-3" />
            <span>{isOnline ? (language === 'ar' ? 'إيقاف التشغيل' : 'POWER OFF') : (language === 'ar' ? 'تشغيل الجهاز' : 'BOOT')}</span>
          </button>
        </div>

        {/* Quick Specs */}
        <div dir="ltr" className="grid grid-cols-3 gap-1.5 pt-1 text-[10px] font-mono tabular-nums">
          <div className="bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] p-1.5 rounded text-center">
            <div className="text-[var(--zorg-text-muted)] text-[9px]">STATUS</div>
            <div className={isOnline ? 'text-[var(--zorg-accent-emerald)] font-bold' : 'text-[var(--zorg-text-muted)] font-bold'}>
              {isOnline ? 'ONLINE' : 'OFFLINE'}
            </div>
          </div>
          <div className="bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] p-1.5 rounded text-center">
            <div className="text-[var(--zorg-text-muted)] text-[9px]">TEMP</div>
            <div className="text-[var(--zorg-accent-cyan)] font-bold">{device.temperatureCelsius.toFixed(1)} °C</div>
          </div>
          <div className="bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] p-1.5 rounded text-center">
            <div className="text-[var(--zorg-text-muted)] text-[9px]">DRAW</div>
            <div className="text-[var(--zorg-accent-amber)] font-bold">{device.powerWatts} W</div>
          </div>
        </div>

        {/* Quick RDP Fullscreen Launch */}
        {realityMachine && (
          <button
            type="button"
            onClick={() => {
              useDigitalTwinStore.getState().setRenderMode('vm-console');
              globalSoundRealityEngine.playLogonChime();
            }}
            className="w-full mt-2 py-1.5 px-3 rounded-lg bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] border border-[var(--zorg-border-strong)] text-[var(--zorg-accent-cyan)] font-mono text-[11px] font-semibold flex items-center justify-center gap-2 transition-colors group"
          >
            <Monitor className="w-3.5 h-3.5 text-[var(--zorg-accent-cyan)]" />
            <span>{language === 'ar' ? 'فتح وحدة التحكم الكاملة RDP' : 'Open Full VM Console (RDP)'}</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto no-scrollbar border-b border-[var(--zorg-border-subtle)] bg-[var(--zorg-bg-elevated)] text-[10px] font-mono relative z-20 pointer-events-auto">
        <button
          onClick={() => setActiveTab('network')}
          data-testid="tab-network-inspector"
          data-state={activeTab === 'network' ? 'active' : 'inactive'}
          className={`flex-1 py-2 px-2 text-center whitespace-nowrap border-b-2 transition-colors ${
            activeTab === 'network'
              ? 'border-cyan-400 text-cyan-300 font-bold bg-cyan-950/20'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          {language === 'ar' ? 'الشبكة والتشخيص' : 'Network & CLI'}
        </button>

        <button
          onClick={() => setActiveTab('system')}
          data-testid="tab-system-inspector"
          data-state={activeTab === 'system' ? 'active' : 'inactive'}
          className={`flex-1 py-2 px-2 text-center whitespace-nowrap border-b-2 transition-colors ${
            activeTab === 'system'
              ? 'border-cyan-400 text-cyan-300 font-bold bg-cyan-950/20'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          {language === 'ar' ? 'النظام والعتاد' : 'System & HW'}
        </button>

        {realityMachine && (
          <>
            <button
              onClick={() => setActiveTab('desktop')}
              data-testid="tab-desktop"
              data-state={activeTab === 'desktop' ? 'active' : 'inactive'}
              className={`flex-1 py-2 px-2 text-center whitespace-nowrap border-b-2 transition-colors ${
                activeTab === 'desktop'
                  ? 'border-cyan-400 text-cyan-300 font-bold bg-cyan-950/20'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              {language === 'ar' ? 'سطح المكتب' : 'Desktop'}
            </button>
            <button
              onClick={() => setActiveTab('processes')}
              data-testid="tab-processes-inspector"
              data-state={activeTab === 'processes' ? 'active' : 'inactive'}
              className={`flex-1 py-2 px-2 text-center whitespace-nowrap border-b-2 transition-colors ${
                activeTab === 'processes'
                  ? 'border-cyan-400 text-cyan-300 font-bold bg-cyan-950/20'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              {language === 'ar' ? `العمليات (${processes.length})` : `Proc (${processes.length})`}
            </button>
            <button
              onClick={() => setActiveTab('sessions')}
              data-testid="tab-sessions-inspector"
              data-state={activeTab === 'sessions' ? 'active' : 'inactive'}
              className={`flex-1 py-2 px-2 text-center whitespace-nowrap border-b-2 transition-colors ${
                activeTab === 'sessions'
                  ? 'border-cyan-400 text-cyan-300 font-bold bg-cyan-950/20'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              {language === 'ar' ? `الجلسات (${sessions.length})` : `Sess (${sessions.length})`}
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              data-testid="tab-logs-inspector"
              data-state={activeTab === 'logs' ? 'active' : 'inactive'}
              className={`flex-1 py-2 px-2 text-center whitespace-nowrap border-b-2 transition-colors ${
                activeTab === 'logs'
                  ? 'border-cyan-400 text-cyan-300 font-bold bg-cyan-950/20'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              {language === 'ar' ? 'السجلات' : 'Logs'}
            </button>
          </>
        )}

        <button
          onClick={() => setActiveTab('kerberos')}
          data-state={activeTab === 'kerberos' ? 'active' : 'inactive'}
          className={`flex-1 py-2 px-2 text-center whitespace-nowrap border-b-2 transition-colors ${
            activeTab === 'kerberos'
              ? 'border-cyan-400 text-cyan-300 font-bold bg-cyan-950/20'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
          data-testid="tab-kerberos-inspector"
        >
          Kerberos
        </button>

        <button
          onClick={() => setActiveTab('ad')}
          data-state={activeTab === 'ad' ? 'active' : 'inactive'}
          className={`flex-1 py-2 px-2 text-center whitespace-nowrap border-b-2 transition-colors ${
            activeTab === 'ad'
              ? 'border-cyan-400 text-cyan-300 font-bold bg-cyan-950/20'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
          data-testid="tab-ad-console"
        >
          AD Console
        </button>

        <button
          onClick={() => setActiveTab('gpo')}
          data-state={activeTab === 'gpo' ? 'active' : 'inactive'}
          className={`flex-1 py-2 px-2 text-center whitespace-nowrap border-b-2 transition-colors ${
            activeTab === 'gpo'
              ? 'border-cyan-400 text-cyan-300 font-bold bg-cyan-950/20'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
          data-testid="tab-group-policy"
        >
          Group Policy
        </button>

        <button
          onClick={() => setActiveTab('rsop')}
          data-state={activeTab === 'rsop' ? 'active' : 'inactive'}
          className={`flex-1 py-2 px-2 text-center whitespace-nowrap border-b-2 transition-colors ${
            activeTab === 'rsop'
              ? 'border-cyan-400 text-cyan-300 font-bold bg-cyan-950/20'
              : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
          data-testid="tab-rsop"
        >
          RSOP
        </button>

        {device.id === 'DC01' && (
          <button
            onClick={() => setActiveTab('dc01')}
            data-state={activeTab === 'dc01' ? 'active' : 'inactive'}
            className={`flex-1 py-2 px-2 text-center whitespace-nowrap border-b-2 transition-colors ${
              activeTab === 'dc01'
                ? 'border-cyan-400 text-cyan-300 font-bold bg-cyan-950/20'
                : 'border-transparent text-slate-500 hover:text-slate-300'
            }`}
            data-testid="tab-dc01-inspector"
          >
            DC01 Health
          </button>
        )}
      </div>

      {/* Tab Panels */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4 custom-scrollbar text-xs">
        {/* ================= TAB: WINDOWS DESKTOP REALITY ================= */}
        {activeTab === 'desktop' && realityMachine && (
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 rounded-lg bg-cyan-950/40 border border-cyan-800/40 text-[10px] font-mono text-cyan-300">
              <span>{language === 'ar' ? 'معاينة مصغرة لسطح المكتب' : 'Mini Desktop Preview'}</span>
              <button
                onClick={() => {
                  useDigitalTwinStore.getState().setRenderMode('vm-console');
                  globalSoundRealityEngine.playLogonChime();
                }}
                className="flex items-center gap-1 font-bold underline hover:text-white"
              >
                <Maximize2 className="w-3 h-3" />
                <span>{language === 'ar' ? 'تكبير كامل (RDP)' : 'Expand Full RDP'}</span>
              </button>
            </div>
            <div className="h-[600px] w-full rounded-lg overflow-hidden border border-slate-800 shadow-2xl">
              <WindowsDesktop key={realityMachine.id} machine={realityMachine} />
            </div>
          </div>
        )}

        {/* ================= TAB: TRUE NETWORK & DIAGNOSTICS ================= */}
        {activeTab === 'network' && (
          <div dir="ltr" className="space-y-3 font-mono tabular-nums text-left">
            {/* Live Interface Card */}
            {(() => {
              const iface = globalNetworkEngine.getInterface(device.id);
              const state = globalNetworkEngine.evaluateInterfaceState(device.id);
              const isIfaceUp = state.operState === 'UP' && isOnline;

              return (
                <div className="space-y-2 bg-[var(--zorg-bg-elevated)] p-2.5 rounded-lg border border-[var(--zorg-border-subtle)]">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-[var(--zorg-accent-cyan)] font-bold">
                      ACTIVE NETWORK INTERFACE
                    </span>
                    <span
                      className={`text-[10px] font-bold ${
                        isIfaceUp
                          ? 'text-[var(--zorg-accent-emerald)]'
                          : 'text-[var(--zorg-accent-rose)]'
                      }`}
                    >
                      {isIfaceUp ? 'OPERATIONAL (UP)' : `DOWN (${state.reason || 'DISCONNECTED'})`}
                    </span>
                  </div>

                  {iface && (
                    <div className="space-y-1 text-[11px] text-[var(--zorg-text-secondary)]">
                      <div className="flex justify-between">
                        <span className="text-[var(--zorg-text-muted)]">Adapter Name:</span>
                        <span className="text-[var(--zorg-text-primary)] font-bold">{iface.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--zorg-text-muted)]">IPv4 Address:</span>
                        <span className="text-[var(--zorg-accent-cyan)] font-bold">{iface.ipAddress}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--zorg-text-muted)]">Subnet Mask:</span>
                        <span>{iface.subnetMask}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--zorg-text-muted)]">Default Gateway:</span>
                        <span>{iface.gateway}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--zorg-text-muted)]">DNS Server:</span>
                        <span>{iface.dnsServers.join(', ')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--zorg-text-muted)]">Physical MAC:</span>
                        <span className="text-[var(--zorg-accent-indigo)]">{iface.macAddress}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--zorg-text-muted)]">VLAN Segment:</span>
                        <span className="text-[var(--zorg-accent-amber)]">VLAN {iface.vlanId}</span>
                      </div>
                      <div className="flex justify-between text-[var(--zorg-text-muted)] pt-1 border-t border-[var(--zorg-border-subtle)]">
                        <span>TX: {iface.data.txPackets} pkts ({iface.data.txBytes.toLocaleString()} B)</span>
                        <span>RX: {iface.data.rxPackets} pkts ({iface.data.rxBytes.toLocaleString()} B)</span>
                      </div>

                      {iface.connectedCableId && cables[iface.connectedCableId] && (() => {
                        const cb = cables[iface.connectedCableId!];
                        const isCbConnected = cb.status === 'CONNECTED';
                        return (
                          <div
                            data-testid={`cable-card-${cb.id}`}
                            className="p-2 rounded bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] mt-2 space-y-1.5"
                          >
                            <div className="flex justify-between items-center text-[10px]">
                              <span className="text-[var(--zorg-text-secondary)] font-bold">PHYSICAL CABLE: {cb.id}</span>
                              <span className={`font-bold ${isCbConnected ? 'text-[var(--zorg-accent-emerald)]' : 'text-[var(--zorg-accent-rose)]'}`}>
                                {isCbConnected ? 'CONNECTED' : 'DISCONNECTED'}
                              </span>
                            </div>
                            <button
                              type="button"
                              data-testid={isCbConnected ? "cable-disconnect-btn" : "cable-reconnect-btn"}
                              onClick={() => isCbConnected ? disconnectCable(cb.id) : connectCable(cb.id)}
                              className={`w-full py-1 px-2 rounded text-[10px] font-bold transition-colors border ${
                                isCbConnected
                                  ? 'bg-[var(--zorg-bg-elevated)] hover:bg-[var(--zorg-bg-canvas)] text-[var(--zorg-accent-rose)] border-[var(--zorg-accent-rose)]'
                                  : 'bg-[var(--zorg-bg-elevated)] hover:bg-[var(--zorg-bg-canvas)] text-[var(--zorg-accent-emerald)] border-[var(--zorg-accent-emerald)]'
                              }`}
                            >
                              {isCbConnected ? 'Disconnect Cable' : 'Reconnect Cable'}
                            </button>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Interactive Network Diagnostic CLI */}
            <div className="space-y-2 bg-[var(--zorg-bg-elevated)] p-2.5 rounded-lg border border-[var(--zorg-border-subtle)]" data-testid="network-cli-container">
              <div className="flex justify-between items-center text-[10px] text-[var(--zorg-accent-cyan)] font-bold">
                <div className="flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>SIMULATED NETWORK DIAGNOSTIC CLI</span>
                </div>
              </div>

              {/* Quick action preset buttons */}
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  data-testid="btn-cli-nslookup"
                  onClick={() => { setCliInput('nslookup FILE01'); handleRunCommand('nslookup FILE01'); }}
                  className="px-2 py-0.5 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] text-[var(--zorg-accent-cyan)] text-[10px] border border-[var(--zorg-border-subtle)]"
                >
                  nslookup FILE01
                </button>
                <button
                  type="button"
                  data-testid="btn-cli-ping"
                  onClick={() => { setCliInput('ping DC01'); handleRunCommand('ping DC01'); }}
                  className="px-2 py-0.5 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] text-[var(--zorg-accent-emerald)] text-[10px] border border-[var(--zorg-border-subtle)]"
                >
                  ping DC01
                </button>
                <button
                  type="button"
                  data-testid="btn-cli-testnet"
                  onClick={() => { setCliInput('Test-NetConnection FILE01 -Port 445'); handleRunCommand('Test-NetConnection FILE01 -Port 445'); }}
                  className="px-2 py-0.5 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] text-[var(--zorg-accent-indigo)] text-[10px] border border-[var(--zorg-border-subtle)]"
                >
                  Test SMB (445)
                </button>
                <button
                  type="button"
                  onClick={() => { setCliInput('ipconfig /all'); handleRunCommand('ipconfig /all'); }}
                  className="px-2 py-0.5 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] text-[var(--zorg-text-secondary)] text-[10px] border border-[var(--zorg-border-subtle)]"
                >
                  ipconfig /all
                </button>
                <button
                  type="button"
                  onClick={() => { setCliInput('arp -a'); handleRunCommand('arp -a'); }}
                  className="px-2 py-0.5 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] text-[var(--zorg-text-secondary)] text-[10px] border border-[var(--zorg-border-subtle)]"
                >
                  arp -a
                </button>
                <button
                  type="button"
                  onClick={() => { setCliInput('route print'); handleRunCommand('route print'); }}
                  className="px-2 py-0.5 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] text-[var(--zorg-text-secondary)] text-[10px] border border-[var(--zorg-border-subtle)]"
                >
                  route print
                </button>
              </div>

              {/* Input box */}
              <div className="flex gap-1.5">
                <input
                  type="text"
                  data-testid="cli-command-input"
                  value={cliInput}
                  onChange={(e) => setCliInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleRunCommand()}
                  placeholder="e.g. nslookup FILE01, ping 10.10.10.10"
                  className="flex-1 bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] rounded px-2.5 py-1 text-xs text-[var(--zorg-text-primary)] placeholder:text-[var(--zorg-text-muted)] focus:outline-none focus:border-[var(--zorg-accent-cyan)]"
                />
                <button
                  type="button"
                  data-testid="btn-run-cli-command"
                  onClick={() => handleRunCommand()}
                  className="px-3 py-1 bg-[var(--zorg-accent-cyan)] text-white font-bold rounded text-xs flex items-center gap-1"
                >
                  <Play className="w-3 h-3" />
                  <span>RUN</span>
                </button>
              </div>

              {/* Output Display */}
              {cliOutput && (
                <pre
                  data-testid="cli-command-output"
                  className="p-2.5 rounded bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] text-[10px] text-[var(--zorg-text-primary)] overflow-x-auto whitespace-pre font-mono leading-relaxed"
                >
                  {cliOutput}
                </pre>
              )}
            </div>

            {/* If CORE-SW01: Show Switch MAC Address Table */}
            {device.id === 'CORE-SW01' && (
              <div className="space-y-1.5 bg-[var(--zorg-bg-elevated)] p-2.5 rounded-lg border border-[var(--zorg-border-subtle)]" data-testid="switch-mac-table-card">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-[var(--zorg-accent-indigo)] font-bold">
                    L2 MAC ADDRESS TABLE (SWITCHING FABRIC)
                  </span>
                  <span className="text-[10px] text-[var(--zorg-text-muted)]">
                    {globalNetworkEngine.switching.getMacTable().length} ENTRIES
                  </span>
                </div>
                <div className="space-y-1 text-[10px]">
                  {globalNetworkEngine.switching.getMacTable().map((macEntry, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center p-1.5 rounded bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)]"
                    >
                      <span className="font-bold text-[var(--zorg-text-primary)]">{macEntry.macAddress}</span>
                      <span className="text-[var(--zorg-accent-cyan)]">Port Gi1/0/{macEntry.portNumber}</span>
                      <span className="text-[var(--zorg-accent-indigo)]">VLAN {macEntry.vlanId}</span>
                      <span className="text-[var(--zorg-text-muted)]">{macEntry.static ? 'STATIC' : 'DYNAMIC'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* If FILE01: Show SMB Shares */}
            {device.id === 'FILE01' && (
              <div className="space-y-2 bg-[var(--zorg-bg-elevated)] p-2.5 rounded-lg border border-[var(--zorg-border-subtle)]" data-testid="smb-shares-card">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-[var(--zorg-accent-emerald)] font-bold">
                    SMB SHARES (LANMANSERVER)
                  </span>
                  <span className="text-[10px] text-[var(--zorg-text-muted)]">PORT 445</span>
                </div>
                <div className="space-y-1.5">
                  {globalNetworkEngine.smb.getShares().map((sh, idx) => (
                    <div key={idx} className="p-2 rounded bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] space-y-1">
                      <div className="flex justify-between items-center text-[11px]">
                        <div className="flex items-center gap-1.5 font-bold text-[var(--zorg-text-primary)]">
                          <Share2 className="w-3.5 h-3.5 text-[var(--zorg-accent-emerald)]" />
                          <span>\\\\FILE01\\{sh.name}</span>
                        </div>
                        <span className="text-[10px] text-[var(--zorg-text-muted)]">{sh.readOnly ? 'READ-ONLY' : 'READ/WRITE'}</span>
                      </div>
                      <div className="text-[10px] text-[var(--zorg-text-secondary)]">{sh.description}</div>
                      <div className="flex gap-1.5 pt-1">
                        <button
                          type="button"
                          data-testid={`smb-${sh.name.toLowerCase()}-connect-sara`}
                          onClick={() => handleTestSmbShare(sh.name, 'sara.finance')}
                          className="px-2 py-0.5 rounded bg-[var(--zorg-bg-elevated)] hover:bg-[var(--zorg-bg-canvas)] text-[10px] text-[var(--zorg-accent-cyan)] border border-[var(--zorg-border-subtle)]"
                        >
                          Connect as Sara
                        </button>
                        <button
                          type="button"
                          data-testid={`smb-${sh.name.toLowerCase()}-connect-omar`}
                          onClick={() => handleTestSmbShare(sh.name, 'omar.hr')}
                          className="px-2 py-0.5 rounded bg-[var(--zorg-bg-elevated)] hover:bg-[var(--zorg-bg-canvas)] text-[10px] text-[var(--zorg-accent-indigo)] border border-[var(--zorg-border-subtle)]"
                        >
                          Connect as Omar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                {smbAccessResult && (
                  <div
                    data-testid="smb-access-result"
                    data-result={smbAccessResult.success ? 'success' : 'access-denied'}
                    data-auth-success={smbAccessResult.authenticationSucceeded ? 'true' : 'false'}
                    data-authz-success={smbAccessResult.authorizationSucceeded ? 'true' : 'false'}
                    data-failure-reason={smbAccessResult.failureReason || ''}
                    className="p-3.5 rounded-lg bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] text-[10px] font-mono space-y-2.5"
                  >
                    <div className="flex items-center justify-between border-b border-[var(--zorg-border-subtle)] pb-1.5">
                      <span className="text-[10px] text-[var(--zorg-text-secondary)] font-bold">SMB ACCESS LOG</span>
                      <span className={`text-[10px] font-bold ${
                        smbAccessResult.success
                          ? 'text-[var(--zorg-accent-emerald)]'
                          : 'text-[var(--zorg-accent-rose)]'
                      }`}>
                        {smbAccessResult.success ? 'SUCCESS (0x0)' : `DENIED (${smbAccessResult.failureReason})`}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[10px]">
                      <div>
                        <span className="text-[var(--zorg-text-muted)] text-[9px]">Client Host:</span>
                        <div className="text-[var(--zorg-text-primary)] font-bold font-mono">{selectedDeviceId === 'FILE01' ? 'FIN-WS01' : selectedDeviceId}</div>
                      </div>
                      <div>
                        <span className="text-[var(--zorg-text-muted)] text-[9px]">Server Host:</span>
                        <div className="text-[var(--zorg-text-primary)] font-mono">FILE01</div>
                      </div>
                      <div>
                        <span className="text-[var(--zorg-text-muted)] text-[9px]">Share Path:</span>
                        <div className="text-[var(--zorg-text-primary)] font-mono font-bold">\\\\FILE01\\{smbAccessResult.shareName}</div>
                      </div>
                      <div>
                        <span className="text-[var(--zorg-text-muted)] text-[9px]">Identity:</span>
                        <div className="text-[var(--zorg-text-primary)] font-mono">{smbAccessResult.userPrincipal || 'ANONYMOUS'}</div>
                      </div>
                      <div>
                        <span className="text-[var(--zorg-text-muted)] text-[9px]">Kerberos TGS:</span>
                        <div className="text-[var(--zorg-text-primary)] font-mono truncate">{smbAccessResult.serviceSpn || 'NONE'}</div>
                      </div>
                      <div>
                        <span className="text-[var(--zorg-text-muted)] text-[9px]">Ticket ID:</span>
                        <div className="text-[var(--zorg-text-primary)] font-mono truncate">{smbAccessResult.ticketId || 'NONE'}</div>
                      </div>
                      <div>
                        <span className="text-[var(--zorg-text-muted)] text-[9px]">Rights:</span>
                        <div className="font-mono font-bold text-[var(--zorg-accent-cyan)]">{smbAccessResult.effectiveRights || 'NONE'}</div>
                      </div>
                      <div>
                        <span className="text-[var(--zorg-text-muted)] text-[9px]">Latency:</span>
                        <div className="text-[var(--zorg-text-primary)] font-mono">{smbAccessResult.latencyMs} ms</div>
                      </div>
                    </div>

                    {!smbAccessResult.success && (
                      <div className="pt-1.5 border-t border-[var(--zorg-border-subtle)] text-[10px] text-[var(--zorg-accent-rose)] font-sans leading-relaxed">
                        {smbAccessResult.errorDetails || 'Access Denied'}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        {/* ================= TAB 1: SYSTEM SPECIFICATIONS ================= */}
        {activeTab === 'system' && (
          <div className="space-y-3 font-mono tabular-nums">
            {/* Offline Alert */}
            {!isOnline && (
              <div className="p-3 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-accent-rose)] text-[var(--zorg-accent-rose)] text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  {language === 'ar'
                    ? 'الجهاز متوقف عن العمل حالياً. العمليات ومنافذ الشبكة معطلة.'
                    : 'System is currently powered off. Kernel halted and NIC interfaces offline.'}
                </span>
              </div>
            )}

            {/* Hardware Information Table */}
            <div className="space-y-1.5 bg-[var(--zorg-bg-elevated)] p-2.5 rounded-lg border border-[var(--zorg-border-subtle)]">
              <div className="text-[10px] text-[var(--zorg-accent-cyan)] font-bold mb-1">
                {language === 'ar' ? 'مواصفات العتاد الفيزيائي' : 'PHYSICAL HARDWARE SPECS'}
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-[var(--zorg-text-muted)]">Model:</span>
                <span className="text-[var(--zorg-text-primary)] text-right">{device.model}</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-[var(--zorg-text-muted)]">Serial #:</span>
                <span className="text-[var(--zorg-text-secondary)]">{device.serialNumber}</span>
              </div>
              {device.rackId && (
                <div className="flex justify-between text-[11px]">
                  <span className="text-[var(--zorg-text-muted)]">Rack Location:</span>
                  <span className="text-[var(--zorg-text-secondary)]">
                    {device.rackId} (RU {device.rackUnitStart} — {device.rackUnitStart! + device.rackUnitHeight! - 1})
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[11px]">
                <span className="text-[var(--zorg-text-muted)]">Fan Speed:</span>
                <span className="text-[var(--zorg-text-secondary)]">{device.fanRpm} RPM</span>
              </div>
            </div>

            {/* Network Interfaces */}
            {device.interfaces && (
              <div className="space-y-1.5 bg-[var(--zorg-bg-elevated)] p-2.5 rounded-lg border border-[var(--zorg-border-subtle)]">
                <div className="text-[10px] text-[var(--zorg-accent-cyan)] font-bold mb-1">
                  {language === 'ar' ? 'بطاقات واجهات الشبكة (NIC)' : 'NETWORK INTERFACES'}
                </div>
                {device.interfaces.map((nic, idx) => (
                  <div key={idx} className="p-1.5 rounded bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] space-y-0.5">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="font-bold text-[var(--zorg-text-primary)]">{nic.name}</span>
                      <span
                        className={`text-[10px] font-semibold ${
                          nic.status === 'UP' && isOnline
                            ? 'text-[var(--zorg-accent-emerald)]'
                            : 'text-[var(--zorg-accent-rose)]'
                        }`}
                      >
                        {isOnline ? nic.status : 'DOWN'}
                      </span>
                    </div>
                    <div className="flex justify-between text-[10px] text-[var(--zorg-text-muted)]">
                      <span>IP: {nic.ip}</span>
                      <span>MAC: {nic.mac}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Firewall Metrics if FW-01 */}
            {device.firewallState && (
              <div className="space-y-2 bg-[var(--zorg-bg-elevated)] p-2.5 rounded-lg border border-[var(--zorg-border-subtle)]">
                <div className="text-[10px] text-[var(--zorg-accent-cyan)] font-bold">
                  {language === 'ar' ? 'حالة جدار الحماية (NGFW)' : 'FIREWALL SECURITY ZONES'}
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div className="p-2 rounded bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)]">
                    <div className="text-[var(--zorg-text-muted)]">ACTIVE SESSIONS</div>
                    <div className="text-[var(--zorg-accent-cyan)] font-bold text-sm">
                      {isOnline ? device.firewallState.activeSessions : 0}
                    </div>
                  </div>
                  <div className="p-2 rounded bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)]">
                    <div className="text-[var(--zorg-text-muted)]">INSPECTION RATE</div>
                    <div className="text-[var(--zorg-accent-emerald)] font-bold text-sm">
                      {isOnline ? `${device.firewallState.inspectionThroughputMbps} Mbps` : '0 Mbps'}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  {device.firewallState.zones.map((zone, zIdx) => (
                    <div key={zIdx} className="flex justify-between items-center text-[10px] p-1 rounded bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)]">
                      <span className="font-semibold text-[var(--zorg-text-primary)]">{zone.name}</span>
                      <span className="text-[var(--zorg-text-muted)]">{zone.interfaces.join(', ')}</span>
                      <span className={zone.defaultAction === 'ALLOW' ? 'text-[var(--zorg-accent-emerald)]' : 'text-[var(--zorg-accent-rose)]'}>
                        {zone.defaultAction}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 2: ACTIVE PROCESSES ================= */}
        {activeTab === 'processes' && realityMachine && (
          <div className="space-y-1.5 font-mono tabular-nums">
            <div className="text-[10px] text-[var(--zorg-text-muted)] mb-1 flex justify-between">
              <span>REAL PROCESS TREE</span>
              <span>COUNT: {processes.length}</span>
            </div>
            {processes.length === 0 ? (
              <div className="p-4 text-center text-[var(--zorg-text-muted)] text-xs">
                {language === 'ar' ? 'لا توجد عمليات قيد التشغيل (الجهاز متوقف)' : 'No processes running (Machine is offline)'}
              </div>
            ) : (
              processes.map((proc) => (
                <div
                  key={proc.pid}
                  className="p-2 rounded bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] space-y-0.5 hover:border-[var(--zorg-border-strong)] transition-colors"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[var(--zorg-text-primary)]">{proc.name}</span>
                    <span className="text-[10px] text-[var(--zorg-accent-cyan)]">
                      PID {proc.pid}
                    </span>
                  </div>
                  <div className="flex justify-between text-[10px] text-[var(--zorg-text-secondary)]">
                    <span className="truncate max-w-[180px]">User: {proc.userName}</span>
                    <span className="text-[var(--zorg-text-muted)]">Mem: {proc.memoryMb} MB</span>
                  </div>
                  <div className="text-[9px] text-[var(--zorg-text-muted)] truncate">{proc.commandLine}</div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ================= TAB 3: USER SESSIONS ================= */}
        {activeTab === 'sessions' && realityMachine && (
          <div className="space-y-3 font-mono" data-testid="sessions-panel">
            {sessions.length === 0 ? (
              device.category === 'workstation' ? (
                <div className="p-3.5 rounded-xl bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] space-y-3 font-sans text-xs" data-testid="domain-login-status" data-state={logonError ? "failed" : "none"}>
                  <div className="flex flex-col items-center justify-center py-2 space-y-1">
                    <div className="w-12 h-12 rounded-full bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-strong)] flex items-center justify-center text-[var(--zorg-accent-cyan)]">
                      <Users className="w-6 h-6" />
                    </div>
                    <div className="text-[var(--zorg-text-primary)] font-bold text-center">
                      {language === 'ar' ? 'سجل الدخول إلى مجال NEXORA' : 'NEXORA Domain Sign In'}
                    </div>
                    <div className="text-[10px] text-[var(--zorg-text-muted)] text-center">
                      {language === 'ar' ? 'سجل الدخول باستخدام بيانات اعتماد المجال الخاصة بك' : 'Sign in to your domain-joined workstation'}
                    </div>
                  </div>

                  {logonError && (
                    <div data-testid="domain-login-error" className="p-2.5 rounded bg-[var(--zorg-bg-surface)] border border-[var(--zorg-accent-rose)] text-[var(--zorg-accent-rose)] text-[10px] font-mono flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{language === 'ar' ? `فشل تسجيل الدخول: ${logonError}` : `Logon Failed: ${logonError}`}</span>
                    </div>
                  )}

                  <div className="space-y-2">
                    <div>
                      <label className="text-[10px] text-[var(--zorg-text-muted)] font-bold block mb-1">
                        {language === 'ar' ? 'اسم المستخدم / UPN' : 'Username / UPN'}
                      </label>
                      <input
                        type="text"
                        data-testid="domain-username-input"
                        value={logonUsername}
                        onChange={(e) => setLogonUsername(e.target.value)}
                        placeholder="sara.finance or omar.hr"
                        className="w-full bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] rounded px-2.5 py-1.5 text-xs text-[var(--zorg-text-primary)] focus:outline-none focus:border-[var(--zorg-accent-cyan)] font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-[var(--zorg-text-muted)] font-bold block mb-1">
                        {language === 'ar' ? 'كلمة المرور' : 'Password'}
                      </label>
                      <input
                        type="password"
                        data-testid="domain-password-input"
                        value={logonPassword}
                        onChange={(e) => setLogonPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] rounded px-2.5 py-1.5 text-xs text-[var(--zorg-text-primary)] focus:outline-none focus:border-[var(--zorg-accent-cyan)] font-mono"
                      />
                    </div>

                    {/* Preset Fast Selection Links */}
                    <div className="flex flex-wrap gap-1 pt-1">
                      <button
                        type="button"
                        data-testid="preset-sara"
                        onClick={() => { setLogonUsername('sara.finance'); setLogonPassword('P@ssword123!'); }}
                        className="px-2 py-0.5 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] text-[10px] text-[var(--zorg-accent-cyan)] border border-[var(--zorg-border-subtle)]"
                      >
                        Sara (Finance)
                      </button>
                      <button
                        type="button"
                        data-testid="preset-omar"
                        onClick={() => { setLogonUsername('omar.hr'); setLogonPassword('P@ssword123!'); }}
                        className="px-2 py-0.5 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] text-[10px] text-[var(--zorg-accent-indigo)] border border-[var(--zorg-border-subtle)]"
                      >
                        Omar (HR)
                      </button>
                      <button
                        type="button"
                        data-testid="preset-administrator"
                        onClick={() => { setLogonUsername('administrator'); setLogonPassword('P@ssword123!'); }}
                        className="px-2 py-0.5 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] text-[10px] text-[var(--zorg-accent-amber)] border border-[var(--zorg-border-subtle)]"
                      >
                        Administrator
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleWorkstationLogon(logonUsername, logonPassword)}
                      data-testid="domain-login-btn"
                      className="w-full py-2 bg-[var(--zorg-accent-cyan)] text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-opacity hover:opacity-95 mt-2 font-mono"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'تسجيل الدخول' : 'SIGN IN'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 text-center text-[var(--zorg-text-muted)] text-xs">
                  {language === 'ar' ? 'لا توجد جلسات نشطة' : 'No active sessions'}
                </div>
              )
            ) : (
              <div className="space-y-2 tabular-nums" data-testid="domain-login-status" data-state="authenticated">
                <div className="text-[10px] text-[var(--zorg-text-muted)] mb-1 flex justify-between items-center">
                  <span>ACTIVE AUTHENTICATED SESSIONS</span>
                  <span data-testid="logged-in-user" className="text-[var(--zorg-accent-cyan)] font-bold font-mono">
                    {sessions[0].userName}
                  </span>
                </div>
                {sessions.map((sess) => (
                  <div
                    key={sess.sessionId}
                    className="p-3 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] space-y-2 font-mono"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-[var(--zorg-text-primary)] text-xs">{sess.userName}</span>
                      <span className="text-[10px] text-[var(--zorg-accent-emerald)] font-bold uppercase">
                        {sess.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] text-[var(--zorg-text-secondary)]">
                      <div>
                        <span className="text-[var(--zorg-text-muted)]">Logon: </span>
                        <span className="text-[var(--zorg-text-primary)]">{sess.logonType}</span>
                      </div>
                      <div>
                        <span className="text-[var(--zorg-text-muted)]">Package: </span>
                        <span className="text-[var(--zorg-text-primary)]">{sess.authPackage}</span>
                      </div>
                      <div>
                        <span className="text-[var(--zorg-text-muted)]">IP Source: </span>
                        <span className="text-[var(--zorg-text-primary)]">{sess.sourceIp || '127.0.0.1'}</span>
                      </div>
                      <div>
                        <span className="text-[var(--zorg-text-muted)]">Token ID: </span>
                        <span className="text-[var(--zorg-text-secondary)] text-[9px] truncate">{sess.tokenId}</span>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-[var(--zorg-border-subtle)] flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleWorkstationLogoff(sess.sessionId)}
                        data-testid="domain-logoff-btn"
                        className="px-2.5 py-1 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] text-[var(--zorg-accent-rose)] border border-[var(--zorg-accent-rose)] text-[10px] font-bold"
                      >
                        {language === 'ar' ? 'تسجيل الخروج' : 'Sign Out / Logoff'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 4: SWITCH PORTS (CORE-SW01) ================= */}
        {activeTab === 'ports' && device.ports && (
          <div className="space-y-3 font-mono tabular-nums">
            <div className="text-[10px] text-[var(--zorg-text-muted)] mb-1">
              48-PORT GIGABIT ETHERNET MATRIX
            </div>

            {/* Visual 48-port Grid */}
            <div className="grid grid-cols-8 gap-1.5 p-2 bg-[var(--zorg-bg-elevated)] rounded-lg border border-[var(--zorg-border-subtle)]">
              {device.ports.map((port) => {
                const isSelected = isInspectingPort === port.portNumber;
                const isPortUp = port.linkState === 'UP' && isOnline;
                return (
                  <button
                    type="button"
                    key={port.portNumber}
                    onClick={() => selectPort(port.portNumber)}
                    className={`h-7 rounded flex flex-col items-center justify-center transition-colors border ${
                      isSelected
                        ? 'bg-[var(--zorg-bg-surface)] border-[var(--zorg-accent-cyan)] text-[var(--zorg-accent-cyan)]'
                        : isPortUp
                        ? 'bg-[var(--zorg-bg-surface)] border-[var(--zorg-border-strong)] text-[var(--zorg-accent-emerald)] hover:border-[var(--zorg-accent-emerald)]'
                        : 'bg-[var(--zorg-bg-surface)] border-[var(--zorg-border-subtle)] text-[var(--zorg-text-muted)]'
                    }`}
                  >
                    <span className={`w-1 h-1 rounded-full mb-0.5 ${isPortUp ? 'bg-[var(--zorg-accent-emerald)]' : 'bg-[var(--zorg-text-muted)]'}`} />
                    <span className="text-[8px] font-bold">{port.portNumber}</span>
                  </button>
                );
              })}
            </div>

            {/* Selected Port Inspector Box */}
            {isInspectingPort && (
              <div className="p-2.5 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-accent-cyan)] space-y-1.5 text-xs">
                <div className="flex justify-between items-center text-[var(--zorg-accent-cyan)] font-bold">
                  <span>Port {isInspectingPort} Details</span>
                  <button type="button" onClick={() => selectPort(null)} className="text-[var(--zorg-text-muted)] hover:text-[var(--zorg-text-primary)]">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                {(() => {
                  const p = device.ports?.find((item) => item.portNumber === isInspectingPort);
                  if (!p) return null;
                  return (
                    <div className="space-y-1 text-[11px] text-[var(--zorg-text-secondary)]">
                      <div className="flex justify-between">
                        <span className="text-[var(--zorg-text-muted)]">Label:</span>
                        <span>{p.label}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--zorg-text-muted)]">Link State:</span>
                        <span className={p.linkState === 'UP' && isOnline ? 'text-[var(--zorg-accent-emerald)]' : 'text-[var(--zorg-text-muted)]'}>
                          {isOnline ? p.linkState : 'DOWN'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--zorg-text-muted)]">VLAN:</span>
                        <span className="text-[var(--zorg-accent-indigo)]">VLAN {p.vlan}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--zorg-text-muted)]">Speed:</span>
                        <span>{p.speed}</span>
                      </div>
                      {p.connectedDevice && (
                        <div className="flex justify-between">
                          <span className="text-[var(--zorg-text-muted)]">Target Device:</span>
                          <span className="text-[var(--zorg-accent-cyan)] font-bold">{p.connectedDevice}</span>
                        </div>
                      )}
                      {p.macLearned && (
                        <div className="flex justify-between">
                          <span className="text-[var(--zorg-text-muted)]">Learned MAC:</span>
                          <span>{p.macLearned}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-[var(--zorg-text-muted)] pt-1 border-t border-[var(--zorg-border-subtle)]">
                        <span>TX: {p.txPackets.toLocaleString()}</span>
                        <span>RX: {p.rxPackets.toLocaleString()}</span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB: KERBEROS TICKETS ================= */}
        {activeTab === 'kerberos' && (
          <KerberosInspector workstationHost={device.id} language={language} />
        )}

        {/* ================= TAB: ACTIVE DIRECTORY CONSOLE ================= */}
        {activeTab === 'ad' && (
          <div className="h-[450px]">
            <ActiveDirectoryConsole language={language} />
          </div>
        )}

        {/* ================= TAB: GROUP POLICY CONSOLE ================= */}
        {activeTab === 'gpo' && (
          <div className="min-h-[580px] h-[600px]">
            <GroupPolicyConsole activeMachineId={device.id} />
          </div>
        )}

        {/* ================= TAB: RESULTANT SET OF POLICY ================= */}
        {activeTab === 'rsop' && (
          <div className="min-h-[580px] h-[600px]">
            <ResultantSetOfPolicy activeMachineId={device.id} />
          </div>
        )}

        {/* ================= TAB: DC01 HEALTH ================= */}
        {activeTab === 'dc01' && device.id === 'DC01' && (
          <Dc01Inspector language={language} />
        )}

        {/* ================= TAB 5: EVENT LOGS ================= */}
        {activeTab === 'logs' && realityMachine && (
          <div className="space-y-1.5 font-mono tabular-nums">
            <div className="text-[10px] text-[var(--zorg-text-muted)] mb-1">
              SYSTEM EVENT LOG FEED
            </div>
            {eventLogs.length === 0 ? (
              <div className="p-4 text-center text-[var(--zorg-text-muted)] text-xs">
                {language === 'ar' ? 'لا توجد سجلات مسجلة' : 'No event log entries found'}
              </div>
            ) : (
              eventLogs.slice(0, 10).map((evt) => (
                <div
                  key={evt.id}
                  className="p-2 rounded bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] space-y-0.5 text-[10px]"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[var(--zorg-accent-amber)]">Event ID {evt.eventId}</span>
                    <span className="text-[var(--zorg-text-muted)]">T+{evt.virtualTime}ms</span>
                  </div>
                  <div className="text-[var(--zorg-text-primary)] font-semibold">{evt.task}</div>
                  <div className="text-[var(--zorg-text-muted)] text-[9px]">
                    User: {evt.user} · Computer: {evt.computer}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
