/**
 * OMEGA ULTRA REALITY V1.4 — Windows File Explorer UI
 * High-fidelity Windows enterprise File Explorer supporting drive/directory navigation,
 * breadcrumbs, file search, file preview, CRUD operations, Recycle Bin, and real SMB share browsing.
 * Evaluates active Kerberos TGT + TGS + Share ACL + NTFS ACL on network shares.
 */

import React, { useState, useEffect } from 'react';
import {
  Folder,
  File,
  HardDrive,
  Network,
  Trash2,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  RefreshCw,
  Plus,
  FileText,
  FileSpreadsheet,
  FileCode,
  Shield,
  Search,
  Lock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Eye,
  Info,
} from 'lucide-react';
import { WindowsDesktopEngine } from '../../../engine/reality/windows/WindowsDesktopEngine';
import { FileObject, SimulatedDrive, RecycleBinItem } from '../../../engine/reality/windows/types';
import { globalNetworkEngine } from '../../../engine/reality/network/NetworkEngine';
import { globalRealityEngine } from '../../../engine/reality/RealityEngine';
import { globalSoundRealityEngine } from '../../../engine/reality/SoundRealityEngine';

interface FileExplorerProps {
  desktop: WindowsDesktopEngine;
  initialPath?: string;
  onOpenNotepad?: (filePath: string) => void;
}

export const FileExplorer: React.FC<FileExplorerProps> = ({
  desktop,
  initialPath,
  onOpenNotepad,
}) => {
  const activeSession = desktop.getActiveSession();
  const defaultPath = initialPath || (activeSession.userName ? `C:\\Users\\${activeSession.userName.toLowerCase()}\\Documents` : 'C:\\');

  const [currentPath, setCurrentPath] = useState<string>(defaultPath);
  const [pathInput, setPathInput] = useState<string>(defaultPath);
  const [history, setHistory] = useState<string[]>([defaultPath]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const [selectedFile, setSelectedFile] = useState<FileObject | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isShareAccessError, setIsShareAccessError] = useState<string | null>(null);
  const [shareAccessResult, setShareAccessResult] = useState<{
    state: 'success' | 'denied' | 'unavailable';
    reason: string;
    details?: string;
  } | null>(null);
  const [shareFiles, setShareFiles] = useState<FileObject[]>([]);
  const [isNetworkShare, setIsNetworkShare] = useState<boolean>(false);
  const [newFileName, setNewFileName] = useState<string>('');
  const [isCreatingFile, setIsCreatingFile] = useState<boolean>(false);
  const [newFolderName, setNewFolderName] = useState<string>('');
  const [isCreatingFolder, setIsCreatingFolder] = useState<boolean>(false);
  const [recycleBinItems, setRecycleBinItems] = useState<RecycleBinItem[]>([]);
  const [isRecycleBinView, setIsRecycleBinView] = useState<boolean>(false);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);

  const navigateTo = (newPath: string, addToHistory = true) => {
    const norm = desktop.fileSystem.normalizePath(newPath);
    setCurrentPath(norm);
    setPathInput(norm);
    setSelectedFile(null);
    setIsShareAccessError(null);
    setShareAccessResult(null);
    setRefreshTrigger((prev) => prev + 1);

    if (addToHistory) {
      const nextHist = history.slice(0, historyIndex + 1);
      nextHist.push(norm);
      setHistory(nextHist);
      setHistoryIndex(nextHist.length - 1);
    }
  };

  const goBack = () => {
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      navigateTo(prev, false);
    }
  };

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      navigateTo(next, false);
    }
  };

  const goUp = () => {
    if (isRecycleBinView) {
      setIsRecycleBinView(false);
      navigateTo('C:\\');
      return;
    }
    const parent = desktop.fileSystem.getParentPath(currentPath);
    if (parent) {
      navigateTo(parent);
    }
  };

  // Load items based on path
  useEffect(() => {
    const norm = desktop.fileSystem.normalizePath(currentPath);

    if (norm.toLowerCase().includes('recycle bin') || norm === '::{645FF040-5081-101B-9F08-00AA002F954E}') {
      setIsRecycleBinView(true);
      setIsNetworkShare(false);
      setIsShareAccessError(null);
      setRecycleBinItems(desktop.recycleBin.getItems(activeSession.userSid || undefined));
      return;
    }

    setIsRecycleBinView(false);

    // Check if network UNC path (e.g. \\FILE01\Finance)
    if (norm.startsWith('\\\\')) {
      setIsNetworkShare(true);
      const parts = norm.slice(2).split('\\').filter(Boolean);
      const serverHostname = parts[0] || 'FILE01';
      const shareName = parts[1] || 'Finance';

      // Perform SMB Access Evaluation
      const smbRes = globalNetworkEngine.accessSmbShare({
        sourceDeviceId: desktop.machineId,
        serverHostname,
        shareName,
      });

      if (!smbRes.success) {
        globalSoundRealityEngine.playErrorDing();
        const isUnavailable =
          smbRes.failureReason === 'SERVICE_UNAVAILABLE' ||
          smbRes.error === 'SERVICE_UNAVAILABLE';
        const failureReason =
          smbRes.failureReason ||
          smbRes.error ||
          (isUnavailable ? 'SERVICE_UNAVAILABLE' : 'ACCESS_DENIED');
        const stateType: 'unavailable' | 'denied' = isUnavailable ? 'unavailable' : 'denied';
        const details =
          smbRes.errorDetails ||
          (isUnavailable
            ? `LanmanServer service is stopped on '${serverHostname}'`
            : 'Access Denied');

        setShareAccessResult({
          state: stateType,
          reason: failureReason,
          details,
        });
        setIsShareAccessError(details);
        setShareFiles([]);
      } else {
        setShareAccessResult({
          state: 'success',
          reason: '',
          details: 'Access Granted',
        });
        setIsShareAccessError(null);
        const targetMachine = globalRealityEngine.registry.getMachine(serverHostname);
        if (targetMachine?.desktop?.fileSystem) {
          const subPath = parts.slice(2).join('\\');
          const serverFolder = subPath
            ? `D:\\Shares\\${shareName}\\${subPath}`
            : `D:\\Shares\\${shareName}`;
          const items = targetMachine.desktop.fileSystem.listDirectory(serverFolder);
          setShareFiles(items);
        } else {
          setShareFiles([]);
        }
      }
    } else {
      setIsNetworkShare(false);
      setIsShareAccessError(null);
      setShareAccessResult(null);
    }
  }, [currentPath, desktop, activeSession.userSid, refreshTrigger]);

  const itemsToDisplay = isNetworkShare
    ? shareFiles
    : desktop.fileSystem.listDirectory(currentPath);

  const filteredItems = searchQuery
    ? itemsToDisplay.filter((f) => f.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : itemsToDisplay;

  const handleItemClick = (item: FileObject) => {
    setSelectedFile(item);
  };

  const handleItemDoubleClick = (item: FileObject) => {
    if (item.type === 'DIRECTORY') {
      if (isNetworkShare) {
        const parts = currentPath.split('\\').filter(Boolean);
        navigateTo(`\\\\${parts.join('\\')}\\${item.name}`);
      } else {
        navigateTo(item.fullPath);
      }
    } else if (item.type === 'FILE') {
      if (onOpenNotepad) {
        onOpenNotepad(item.fullPath);
      }
    }
  };

  const handleCreateFile = () => {
    if (!newFileName.trim()) return;
    const res = desktop.fileSystem.createFile({
      parentDirectoryPath: currentPath,
      fileName: newFileName.trim(),
      content: 'Sample text content created in File Explorer.',
      userSid: activeSession.userSid || 'S-1-5-21-99887766-2001',
      userName: activeSession.userName || 'sara.finance',
    });
    if (res.success) {
      setNewFileName('');
      setIsCreatingFile(false);
      setRefreshTrigger((prev) => prev + 1);
    }
  };

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    const res = desktop.fileSystem.createDirectory({
      parentDirectoryPath: currentPath,
      folderName: newFolderName.trim(),
      userSid: activeSession.userSid || 'S-1-5-21-99887766-2001',
      userName: activeSession.userName || 'sara.finance',
    });
    if (res.success) {
      setNewFolderName('');
      setIsCreatingFolder(false);
      setRefreshTrigger((prev) => prev + 1);
    }
  };

  const handleDeleteSelected = () => {
    if (!selectedFile) return;
    desktop.fileSystem.deleteFile({
      filePath: selectedFile.fullPath,
      userSid: activeSession.userSid || 'S-1-5-21-99887766-2001',
      userName: activeSession.userName || 'sara.finance',
    });
    setSelectedFile(null);
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleRestoreRecycleItem = (itemId: string) => {
    desktop.fileSystem.restoreFromRecycleBin(itemId);
    setRefreshTrigger((prev) => prev + 1);
  };

  const getFileIcon = (item: FileObject) => {
    if (item.type === 'DIRECTORY') {
      return <Folder className="w-5 h-5 text-amber-400 fill-amber-400/20" />;
    }
    const ext = item.extension.toLowerCase();
    if (['xlsx', 'csv'].includes(ext)) {
      return <FileSpreadsheet className="w-5 h-5 text-emerald-400" />;
    }
    if (['json', 'ps1', 'bat', 'xml'].includes(ext)) {
      return <FileCode className="w-5 h-5 text-cyan-400" />;
    }
    return <FileText className="w-5 h-5 text-slate-300" />;
  };

  return (
    <div dir="ltr" className="flex flex-col h-full bg-[var(--zorg-bg-surface)] text-[var(--zorg-text-primary)] font-sans select-none text-left tabular-nums" data-testid="file-explorer">
      {/* Top Toolbar */}
      <div className="flex items-center justify-between px-3 py-2 bg-[var(--zorg-bg-elevated)] border-b border-[var(--zorg-border-subtle)] gap-2">
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={goBack}
            disabled={historyIndex <= 0}
            className="p-1.5 rounded hover:bg-[var(--zorg-bg-surface)] disabled:opacity-30 disabled:hover:bg-transparent text-[var(--zorg-text-secondary)]"
            title="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goForward}
            disabled={historyIndex >= history.length - 1}
            className="p-1.5 rounded hover:bg-[var(--zorg-bg-surface)] disabled:opacity-30 disabled:hover:bg-transparent text-[var(--zorg-text-secondary)]"
            title="Forward"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goUp}
            className="p-1.5 rounded hover:bg-[var(--zorg-bg-surface)] text-[var(--zorg-text-secondary)]"
            title="Up to Parent Directory"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setRefreshTrigger((p) => p + 1)}
            className="p-1.5 rounded hover:bg-[var(--zorg-bg-surface)] text-[var(--zorg-text-secondary)]"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Address Breadcrumb Bar */}
        <div className="flex-1 flex items-center bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] rounded px-2.5 py-1 text-xs min-w-0">
          <HardDrive className="w-3.5 h-3.5 text-[var(--zorg-accent-cyan)] mr-1.5 shrink-0" />
          <input
            type="text"
            data-testid="file-explorer-path"
            value={pathInput}
            onChange={(e) => setPathInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                navigateTo(pathInput);
              }
            }}
            className="w-full bg-transparent outline-none text-[var(--zorg-text-primary)] font-mono text-xs"
          />
        </div>

        {/* Search Bar */}
        <div className="flex items-center bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] rounded px-2.5 py-1 text-xs w-44 shrink-0">
          <Search className="w-3.5 h-3.5 text-[var(--zorg-text-muted)] mr-1.5 shrink-0" />
          <input
            type="text"
            placeholder="Search folder..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent outline-none text-[var(--zorg-text-primary)] placeholder:text-[var(--zorg-text-muted)] text-xs"
          />
        </div>
      </div>

      {/* Action Ribbons */}
      <div className="flex items-center gap-2 px-3 py-1.5 bg-[var(--zorg-bg-elevated)]/60 border-b border-[var(--zorg-border-subtle)] text-xs">
        <button
          type="button"
          data-testid="btn-new-file"
          onClick={() => setIsCreatingFile(true)}
          disabled={isNetworkShare || isRecycleBinView}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] border border-[var(--zorg-border-subtle)] text-[var(--zorg-text-primary)] disabled:opacity-40"
        >
          <Plus className="w-3.5 h-3.5 text-[var(--zorg-accent-emerald)]" />
          New Text Document
        </button>
        <button
          type="button"
          onClick={() => setIsCreatingFolder(true)}
          disabled={isNetworkShare || isRecycleBinView}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] border border-[var(--zorg-border-subtle)] text-[var(--zorg-text-primary)] disabled:opacity-40"
        >
          <Plus className="w-3.5 h-3.5 text-[var(--zorg-accent-amber)]" />
          New Folder
        </button>
        {selectedFile && !isRecycleBinView && (
          <button
            type="button"
            data-testid="btn-delete-file"
            onClick={handleDeleteSelected}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] border border-[var(--zorg-accent-rose)] text-[var(--zorg-accent-rose)] ml-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        )}
      </div>

      {/* Modals for Create File / Folder */}
      {isCreatingFile && (
        <div className="flex items-center gap-2 px-3 py-2 bg-[var(--zorg-bg-elevated)] border-b border-[var(--zorg-accent-emerald)] text-xs">
          <span className="text-[var(--zorg-accent-emerald)] font-semibold">File Name:</span>
          <input
            type="text"
            placeholder="NewDocument.txt"
            value={newFileName}
            onChange={(e) => setNewFileName(e.target.value)}
            className="bg-[var(--zorg-bg-surface)] border border-[var(--zorg-accent-emerald)] rounded px-2 py-0.5 text-[var(--zorg-text-primary)] outline-none"
            autoFocus
          />
          <button
            type="button"
            onClick={handleCreateFile}
            className="px-2 py-0.5 bg-[var(--zorg-accent-emerald)] text-white rounded font-medium"
          >
            Create
          </button>
          <button
            type="button"
            onClick={() => setIsCreatingFile(false)}
            className="px-2 py-0.5 bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] text-[var(--zorg-text-secondary)] rounded"
          >
            Cancel
          </button>
        </div>
      )}

      {isCreatingFolder && (
        <div className="flex items-center gap-2 px-3 py-2 bg-[var(--zorg-bg-elevated)] border-b border-[var(--zorg-accent-amber)] text-xs">
          <span className="text-[var(--zorg-accent-amber)] font-semibold">Folder Name:</span>
          <input
            type="text"
            placeholder="New Folder"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            className="bg-[var(--zorg-bg-surface)] border border-[var(--zorg-accent-amber)] rounded px-2 py-0.5 text-[var(--zorg-text-primary)] outline-none"
            autoFocus
          />
          <button
            type="button"
            onClick={handleCreateFolder}
            className="px-2 py-0.5 bg-[var(--zorg-accent-amber)] text-white rounded font-medium"
          >
            Create
          </button>
          <button
            type="button"
            onClick={() => setIsCreatingFolder(false)}
            className="px-2 py-0.5 bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] text-[var(--zorg-text-secondary)] rounded"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Main Split Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Navigation Tree */}
        <div className="w-44 bg-[var(--zorg-bg-elevated)] border-r border-[var(--zorg-border-subtle)] flex flex-col p-2 space-y-1 text-xs overflow-y-auto shrink-0">
          <div className="text-[10px] font-semibold text-[var(--zorg-text-muted)] px-2 py-1">
            Quick Access
          </div>
          {activeSession.userName && (
            <>
              <button
                type="button"
                onClick={() => navigateTo(`C:\\Users\\${activeSession.userName?.toLowerCase()}\\Desktop`)}
                className={`flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--zorg-bg-surface)] text-left ${currentPath.includes('Desktop') ? 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-accent-cyan)] font-medium border border-[var(--zorg-border-strong)]' : 'text-[var(--zorg-text-secondary)]'}`}
              >
                <Folder className="w-4 h-4 text-[var(--zorg-accent-cyan)] shrink-0" />
                Desktop
              </button>
              <button
                type="button"
                onClick={() => navigateTo(`C:\\Users\\${activeSession.userName?.toLowerCase()}\\Documents`)}
                className={`flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--zorg-bg-surface)] text-left ${currentPath.includes('Documents') ? 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-accent-cyan)] font-medium border border-[var(--zorg-border-strong)]' : 'text-[var(--zorg-text-secondary)]'}`}
              >
                <Folder className="w-4 h-4 text-[var(--zorg-accent-cyan)] shrink-0" />
                Documents
              </button>
              <button
                type="button"
                onClick={() => navigateTo(`C:\\Users\\${activeSession.userName?.toLowerCase()}\\Downloads`)}
                className={`flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--zorg-bg-surface)] text-left ${currentPath.includes('Downloads') ? 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-accent-cyan)] font-medium border border-[var(--zorg-border-strong)]' : 'text-[var(--zorg-text-secondary)]'}`}
              >
                <Folder className="w-4 h-4 text-[var(--zorg-accent-cyan)] shrink-0" />
                Downloads
              </button>
            </>
          )}

          <div className="text-[10px] font-semibold text-[var(--zorg-text-muted)] px-2 py-1 pt-3">
            This PC
          </div>
          {desktop.fileSystem.getDrives().map((drive) => (
            <button
              type="button"
              key={drive.letter}
              onClick={() => navigateTo(`${drive.letter}:\\`)}
              className={`flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--zorg-bg-surface)] text-left ${currentPath.startsWith(`${drive.letter}:`) ? 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-accent-cyan)] font-medium border border-[var(--zorg-border-strong)]' : 'text-[var(--zorg-text-secondary)]'}`}
            >
              <HardDrive className="w-4 h-4 text-[var(--zorg-text-muted)] shrink-0" />
              {drive.label} ({drive.letter}:)
            </button>
          ))}

          {desktop.getMappedDrives().length > 0 && (
            <>
              <div className="text-[10px] font-semibold text-[var(--zorg-accent-amber)] px-2 py-1 pt-3">
                Mapped Network Drives
              </div>
              {desktop.getMappedDrives().map((drive) => (
                <button
                  type="button"
                  key={drive.driveLetter}
                  data-testid={`mapped-drive-${drive.driveLetter.replace(':', '')}`}
                  onClick={() => navigateTo(drive.remotePath)}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--zorg-bg-surface)] text-left ${currentPath.startsWith(drive.remotePath) ? 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-accent-cyan)] font-medium border border-[var(--zorg-border-strong)]' : 'text-[var(--zorg-text-secondary)]'}`}
                >
                  <Network className="w-4 h-4 text-[var(--zorg-accent-emerald)] shrink-0" />
                  {drive.label || drive.remotePath} ({drive.driveLetter})
                </button>
              ))}
            </>
          )}

          <div className="text-[10px] font-semibold text-[var(--zorg-text-muted)] px-2 py-1 pt-3">
            Network Shares
          </div>
          <button
            type="button"
            onClick={() => navigateTo('\\\\FILE01\\Finance')}
            className={`flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--zorg-bg-surface)] text-left ${currentPath.startsWith('\\\\FILE01\\Finance') ? 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-accent-cyan)] font-medium border border-[var(--zorg-border-strong)]' : 'text-[var(--zorg-text-secondary)]'}`}
          >
            <Network className="w-4 h-4 text-[var(--zorg-accent-emerald)] shrink-0" />
            {"\\\\FILE01\\Finance"}
          </button>
          <button
            type="button"
            onClick={() => navigateTo('\\\\FILE01\\HR')}
            className={`flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--zorg-bg-surface)] text-left ${currentPath.startsWith('\\\\FILE01\\HR') ? 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-accent-cyan)] font-medium border border-[var(--zorg-border-strong)]' : 'text-[var(--zorg-text-secondary)]'}`}
          >
            <Network className="w-4 h-4 text-[var(--zorg-accent-cyan)] shrink-0" />
            {"\\\\FILE01\\HR"}
          </button>
          <button
            type="button"
            onClick={() => navigateTo('\\\\FILE01\\IT')}
            className={`flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--zorg-bg-surface)] text-left ${currentPath.startsWith('\\\\FILE01\\IT') ? 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-accent-cyan)] font-medium border border-[var(--zorg-border-strong)]' : 'text-[var(--zorg-text-secondary)]'}`}
          >
            <Network className="w-4 h-4 text-[var(--zorg-accent-indigo)] shrink-0" />
            {"\\\\FILE01\\IT"}
          </button>

          <div className="text-[10px] font-semibold text-[var(--zorg-text-muted)] px-2 py-1 pt-3">
            System
          </div>
          <button
            type="button"
            onClick={() => navigateTo('Recycle Bin')}
            className={`flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[var(--zorg-bg-surface)] text-left ${isRecycleBinView ? 'bg-[var(--zorg-bg-surface)] text-[var(--zorg-accent-cyan)] font-medium border border-[var(--zorg-border-strong)]' : 'text-[var(--zorg-text-secondary)]'}`}
          >
            <Trash2 className="w-4 h-4 text-[var(--zorg-accent-rose)] shrink-0" />
            Recycle Bin
          </button>
        </div>

        {/* Center File Content List */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Share Access Result Banner / Indicator */}
          {isNetworkShare && shareAccessResult && (
            shareAccessResult.state === 'success' ? (
              <div
                data-testid="file-access-result"
                data-state="success"
                data-reason=""
                className="sr-only"
                aria-hidden="true"
              />
            ) : (
              <div
                data-testid="file-access-result"
                data-state={shareAccessResult.state}
                data-reason={shareAccessResult.reason}
                className={`m-3 p-3 rounded flex items-start gap-2.5 text-xs bg-[var(--zorg-bg-elevated)] border ${
                  shareAccessResult.state === 'unavailable'
                    ? 'border-[var(--zorg-accent-amber)] text-[var(--zorg-text-primary)]'
                    : 'border-[var(--zorg-accent-rose)] text-[var(--zorg-text-primary)]'
                }`}
              >
                <AlertTriangle
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    shareAccessResult.state === 'unavailable' ? 'text-[var(--zorg-accent-amber)]' : 'text-[var(--zorg-accent-rose)]'
                  }`}
                />
                <div>
                  <div
                    className={`font-semibold ${
                      shareAccessResult.state === 'unavailable' ? 'text-[var(--zorg-accent-amber)]' : 'text-[var(--zorg-accent-rose)]'
                    }`}
                  >
                    {shareAccessResult.state === 'unavailable'
                      ? 'Network Share Unavailable'
                      : 'Network Share Access Denied'}
                  </div>
                  <div className="mt-0.5 text-[var(--zorg-text-primary)]">{shareAccessResult.details}</div>
                  <div className="mt-1.5 text-[11px] text-[var(--zorg-text-secondary)]">
                    {shareAccessResult.state === 'unavailable'
                      ? `LanmanServer service is stopped on '${currentPath.slice(2).split('\\')[0] || 'FILE01'}'. Start the service via Services Console to resume share operations.`
                      : 'Kerberos authentication and NTFS authorization failed. Verify that your logged-in user possesses valid TGT/TGS tickets and the required Security Group memberships.'}
                  </div>
                </div>
              </div>
            )
          )}

          {/* Recycle Bin View */}
          {isRecycleBinView ? (
            <div className="flex-1 p-3 overflow-y-auto">
              <div className="text-xs text-[var(--zorg-text-secondary)] mb-2 font-medium">
                Recycle Bin ({recycleBinItems.length} items)
              </div>
              {recycleBinItems.length === 0 ? (
                <div className="text-xs text-[var(--zorg-text-muted)] py-6 text-center">
                  Recycle Bin is empty.
                </div>
              ) : (
                <div className="space-y-1">
                  {recycleBinItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-2 rounded bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] hover:border-[var(--zorg-border-strong)] text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <File className="w-4 h-4 text-[var(--zorg-text-muted)]" />
                        <div>
                          <div className="font-medium text-[var(--zorg-text-primary)]">{item.originalName}</div>
                          <div className="text-[10px] text-[var(--zorg-text-muted)] font-mono">{item.originalPath}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        data-testid="btn-restore-file"
                        onClick={() => handleRestoreRecycleItem(item.id)}
                        className="flex items-center gap-1 px-2 py-1 bg-[var(--zorg-bg-surface)] hover:bg-[var(--zorg-bg-canvas)] border border-[var(--zorg-accent-cyan)] rounded text-[var(--zorg-accent-cyan)] text-xs font-medium"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Restore
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Normal Directory Listing */
            <div className="flex-1 p-2 overflow-y-auto">
              {/* Header row */}
              <div className="grid grid-cols-12 px-2 py-1 text-[11px] font-semibold text-[var(--zorg-text-muted)] border-b border-[var(--zorg-border-subtle)]">
                <div className="col-span-6">Name</div>
                <div className="col-span-3">Type</div>
                <div className="col-span-3 text-right">Size</div>
              </div>

              {filteredItems.length === 0 && !isShareAccessError && (
                <div className="text-xs text-[var(--zorg-text-muted)] py-8 text-center">
                  This folder is empty.
                </div>
              )}

              <div className="space-y-0.5 mt-1">
                {filteredItems.map((item) => {
                  const isSelected = selectedFile?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      data-testid={`file-row-${item.id}`}
                      onClick={() => handleItemClick(item)}
                      onDoubleClick={() => handleItemDoubleClick(item)}
                      className={`grid grid-cols-12 items-center px-2 py-1.5 rounded cursor-pointer text-xs transition-colors ${
                        isSelected
                          ? 'bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-accent-cyan)] text-[var(--zorg-text-primary)]'
                          : 'hover:bg-[var(--zorg-bg-elevated)] text-[var(--zorg-text-primary)]'
                      }`}
                    >
                      <div className="col-span-6 flex items-center gap-2 min-w-0">
                        {getFileIcon(item)}
                        <span className="truncate font-medium">{item.name}</span>
                      </div>
                      <div className="col-span-3 text-[var(--zorg-text-muted)] text-[11px]">
                        {item.type === 'DIRECTORY' ? 'File folder' : `${item.extension.toUpperCase()} File`}
                      </div>
                      <div className="col-span-3 text-right text-[var(--zorg-text-muted)] text-[11px] font-mono">
                        {item.type === 'DIRECTORY' ? '' : `${(item.sizeBytes / 1024).toFixed(1)} KB`}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Details & Preview Pane */}
        {selectedFile && (
          <div className="w-72 bg-[var(--zorg-bg-elevated)] border-l border-[var(--zorg-border-subtle)] p-3 flex flex-col text-xs overflow-y-auto shrink-0">
            <div className="flex items-center gap-2 pb-2 border-b border-[var(--zorg-border-subtle)]">
              {getFileIcon(selectedFile)}
              <div className="truncate font-semibold text-[var(--zorg-text-primary)]">{selectedFile.name}</div>
            </div>

            <div className="py-2 space-y-1 text-[11px] text-[var(--zorg-text-secondary)] border-b border-[var(--zorg-border-subtle)] font-mono">
              <div><span className="text-[var(--zorg-text-muted)] font-sans">Path:</span> {selectedFile.fullPath}</div>
              <div><span className="text-[var(--zorg-text-muted)] font-sans">Owner:</span> {selectedFile.ownerName}</div>
              <div><span className="text-[var(--zorg-text-muted)] font-sans">Size:</span> {selectedFile.sizeBytes.toLocaleString()} bytes</div>
              <div><span className="text-[var(--zorg-text-muted)] font-sans">Type:</span> {selectedFile.contentType}</div>
            </div>

            {/* NTFS ACL Preview */}
            <div className="py-2 border-b border-[var(--zorg-border-subtle)]">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-[var(--zorg-text-primary)] mb-1">
                <Shield className="w-3.5 h-3.5 text-[var(--zorg-accent-cyan)]" />
                NTFS Permissions
              </div>
              {(() => {
                const acl = desktop.aclEngine.getAcl(selectedFile.aclId);
                if (!acl) return <div className="text-[10px] text-[var(--zorg-text-muted)]">Default permissions</div>;
                return (
                  <div className="space-y-1">
                    {acl.aces.slice(0, 4).map((ace) => (
                      <div
                        key={ace.id}
                        className={`text-[10px] px-1.5 py-0.5 rounded border bg-[var(--zorg-bg-surface)] ${
                          ace.permissionType === 'DENY'
                            ? 'border-[var(--zorg-accent-rose)] text-[var(--zorg-accent-rose)]'
                            : 'border-[var(--zorg-accent-emerald)] text-[var(--zorg-accent-emerald)]'
                        }`}
                      >
                        <span className="font-semibold">{ace.principalName}:</span> {ace.permissionType} {ace.rights.join(', ')}
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            {/* Content Preview */}
            <div className="pt-2 flex-1 flex flex-col">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-[var(--zorg-text-primary)] mb-1.5">
                <Eye className="w-3.5 h-3.5 text-[var(--zorg-accent-amber)]" />
                Preview
              </div>
              <div
                data-testid="file-preview-content"
                className="flex-1 bg-[var(--zorg-bg-surface)] border border-[var(--zorg-border-subtle)] rounded p-2 text-[11px] font-mono text-[var(--zorg-text-primary)] whitespace-pre-wrap overflow-y-auto max-h-48"
              >
                {selectedFile.contentPreview || '[No text preview available for binary file]'}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Status Bar */}
      <div className="flex items-center justify-between px-3 py-1 bg-[var(--zorg-bg-elevated)] border-t border-[var(--zorg-border-subtle)] text-[11px] text-[var(--zorg-text-muted)]">
        <div>{filteredItems.length} item(s)</div>
        <div className="font-mono">{selectedFile ? `${selectedFile.sizeBytes} bytes` : ''}</div>
      </div>
    </div>
  );
};
