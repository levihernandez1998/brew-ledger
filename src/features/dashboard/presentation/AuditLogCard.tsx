import {
  AuditAction,
  AuditLog,
} from "../../../shared/domain/dashboard/entities";

interface AuditLogCardProps {
  auditLogs: readonly AuditLog[];
  loading: boolean;
}

const ACTION_BADGE_STYLES: Record<string, string> = {
  created: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  activated: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  edited: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  deactivated: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  deleted: "bg-red-500/15 text-red-300 border-red-500/30",
};

function getActionBadgeClass(action: AuditAction): string {
  return (
    ACTION_BADGE_STYLES[action.toLowerCase()] ??
    "bg-stone-800 text-stone-300 border-stone-700"
  );
}

export function AuditLogCard({ auditLogs, loading }: AuditLogCardProps) {
  return (
    <section className="rounded-2xl border border-stone-800 bg-stone-900/70 p-5 space-y-3">
      <h2 className="text-base font-semibold text-stone-100">Audit Logs</h2>
      <div className="space-y-2">
        {auditLogs.map((log) => (
          <div
            key={log.id}
            className="rounded-xl border border-stone-800 bg-stone-950/70 px-3 py-2.5 text-xs space-y-1"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${getActionBadgeClass(log.action)}`}
              >
                {log.action}
              </span>
              <span className="font-mono text-[10px] text-stone-500">
                {log.target_table ?? "system"}
              </span>
            </div>
            <p className="text-[11px] text-stone-400">
              {log.target_id ? `Record: ${log.target_id.slice(0, 8)}… • ` : ""}
              {new Date(log.created_at).toLocaleString()}
            </p>
          </div>
        ))}
        {!loading && auditLogs.length === 0 && (
          <p className="text-xs text-stone-500">
            No audit events recorded yet.
          </p>
        )}
      </div>
    </section>
  );
}
