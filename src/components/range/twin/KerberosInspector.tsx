/**
 * OMEGA ULTRA REALITY V1.3 — Kerberos Ticket Inspector UI
 * Displays cached TGT / TGS tickets, lifetime, session keys, and purge controls.
 */

import React, { useState } from 'react';
import { globalActiveDirectoryEngine } from '../../../engine/reality/identity/ActiveDirectoryEngine';
import { globalSimulationRuntime } from '../../../engine/runtime/SimulationRuntime';
import { Key, Trash2, AlertTriangle } from 'lucide-react';

interface KerberosInspectorProps {
  workstationHost: string;
  language?: 'en' | 'ar';
}

export const KerberosInspector: React.FC<KerberosInspectorProps> = ({ workstationHost, language = 'en' }) => {
  const [, setRefreshKey] = useState(0);

  const isAr = language === 'ar';
  const vTime = globalSimulationRuntime.clock.getVirtualTime();
  const cache = globalActiveDirectoryEngine.getTicketCache(workstationHost);
  const tickets = cache.listTickets();

  const dcStatus = globalActiveDirectoryEngine.isDcReachable(workstationHost);

  const handlePurge = () => {
    cache.purge();
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div
      data-testid="kerberos-inspector"
      className="p-3 bg-[var(--zorg-bg-surface)] text-[var(--zorg-text-secondary)] text-xs space-y-3 font-mono border-t border-[var(--zorg-border-subtle)]"
    >
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-2 bg-[var(--zorg-bg-elevated)] p-2.5 rounded-lg border border-[var(--zorg-border-subtle)]">
        <div className="flex items-center gap-2 min-w-0">
          <Key className="w-4 h-4 text-[var(--zorg-accent-cyan)] shrink-0" />
          <div className="min-w-0">
            <div className="font-bold text-[var(--zorg-text-primary)] text-xs flex items-center gap-1.5">
              <span>Kerberos Ticket Cache</span>
              <span className="text-[10px] text-[var(--zorg-accent-cyan)]">· {workstationHost}</span>
            </div>
            <div className="text-[10px] text-[var(--zorg-text-muted)]">
              KDC: DC01.NEXORA.LOCAL ({dcStatus.dcOnline && dcStatus.networkOk ? 'REACHABLE' : 'UNREACHABLE'})
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handlePurge}
          data-testid="kerberos-purge-btn"
          className="px-2.5 py-1 rounded-md bg-rose-500/12 hover:bg-rose-500/20 text-rose-600 dark:text-rose-300 border border-rose-500/35 text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer shrink-0"
          title="Simulate 'klist purge'"
        >
          <Trash2 className="w-3 h-3" />
          <span>{isAr ? 'تفريغ التذاكر (klist purge)' : 'klist purge'}</span>
        </button>
      </div>

      {/* Ticket List */}
      <div data-testid="kerberos-ticket-list" className="space-y-2">
        <div className="text-[10px] text-[var(--zorg-text-muted)] font-bold flex justify-between items-center tabular-nums">
          <span>Cached Kerberos Tickets ({tickets.length})</span>
          <span>Virtual Time: +{vTime}s</span>
        </div>

        {tickets.length === 0 ? (
          <div className="p-4 rounded-lg bg-[var(--zorg-bg-elevated)] border border-[var(--zorg-border-subtle)] text-center text-[var(--zorg-text-muted)] space-y-1">
            <AlertTriangle className="w-5 h-5 mx-auto text-amber-500" />
            <div className="text-[var(--zorg-text-primary)] font-bold">No Kerberos Tickets Cached</div>
            <div className="text-[10px]">
              {isAr
                ? 'قم بتسجيل الدخول كـ Domain User أو استعلم عن مشاركة SMB مثل \\\\FILE01\\Finance لإصدار TGT / TGS.'
                : 'Log in as a domain user or access \\\\FILE01\\Finance SMB share to request TGT/TGS tickets.'}
            </div>
          </div>
        ) : (
          tickets.map((t) => {
            const isTgt = t.ticketType === 'TGT';
            const isExpired = t.expiresAtVirtualTime <= vTime;

            return (
              <div
                key={t.ticketId}
                data-testid={`kerberos-ticket-${t.ticketId}`}
                data-ticket-type={t.ticketType}
                data-service-principal={t.servicePrincipal}
                className={`p-2.5 rounded-lg border space-y-1.5 transition-colors ${
                  isExpired
                    ? 'bg-rose-500/10 border-rose-500/35 text-rose-700 dark:text-rose-200'
                    : isTgt
                    ? 'bg-cyan-500/10 border-cyan-500/35 text-[var(--zorg-text-primary)]'
                    : 'bg-emerald-500/10 border-emerald-500/35 text-[var(--zorg-text-primary)]'
                }`}
              >
                <div className="flex items-center justify-between border-b border-[var(--zorg-border-subtle)] pb-1.5 gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`text-[10px] font-bold shrink-0 ${
                        isTgt ? 'text-[var(--zorg-accent-cyan)]' : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {t.ticketType}
                    </span>
                    <span className="font-bold text-[var(--zorg-text-primary)] text-xs truncate">
                      {t.servicePrincipal}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-bold shrink-0 ${
                      isExpired ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {isExpired ? 'EXPIRED' : 'VALID'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] text-[var(--zorg-text-muted)] tabular-nums">
                  <div>
                    <span>Client: </span>
                    <span className="text-[var(--zorg-text-primary)]">{t.clientPrincipal}</span>
                  </div>
                  <div>
                    <span>Domain: </span>
                    <span className="text-[var(--zorg-text-primary)]">{t.domain}</span>
                  </div>
                  <div>
                    <span>Issued: </span>
                    <span className="text-[var(--zorg-text-secondary)]">+{t.issuedAtVirtualTime}s</span>
                  </div>
                  <div>
                    <span>Expires: </span>
                    <span className={isExpired ? 'text-rose-500 font-bold' : 'text-emerald-600 dark:text-emerald-400'}>
                      +{t.expiresAtVirtualTime}s
                    </span>
                  </div>
                  <div className="col-span-2 text-[9px] text-[var(--zorg-text-muted)] truncate">
                    Flags: {t.flags.join(', ')} · SessionKey: {t.sessionKeyId}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
