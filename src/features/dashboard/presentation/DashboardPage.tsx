import {
  Activity,
  Coffee,
  FolderTree,
  KeyRound,
  LogOut,
  RefreshCw,
  ShieldAlert,
  Users,
} from "lucide-react";
import type { PhotoCapturePort } from "../../../shared/domain/camera/camera";
import { getPlatformLabel } from "../../../shared/infrastructure/platform";
import { MetricCard } from "../../../shared/ui/MetricCard";
import { signOutUser } from "../../auth/application/signOut";
import { PermissionsMatrixCard } from "../../permissions/presentation/PermissionsMatrixCard";
import { ProfileDirectoryCard } from "../../profiles/presentation/ProfileDirectoryCard";
import { AuditLogCard } from "./AuditLogCard";
import { useSuperadminOverview } from "./useSuperadminOverview";
import { AuthUser } from "@supabase/supabase-js";
import { AuthRepository } from "../../../shared/domain/auth/repository";
import { DashboardRepository } from "../../../shared/domain/dashboard/repository";
import { ProfileManagementRepository } from "../../../shared/domain/profile/repository";
import { PermissionsRepository } from "../../../shared/domain/permission/repository";
import { hasEvaluatedPermission } from "../../../shared/domain/permission/evaluator";

interface DashboardPageProps {
  user: AuthUser;
  authRepository: AuthRepository;
  dashboardRepository: DashboardRepository;
  profileRepository: ProfileManagementRepository;
  permissionsRepository: PermissionsRepository;
  cameraPort: PhotoCapturePort;
}

export function DashboardPage({
  user,
  authRepository,
  dashboardRepository,
  profileRepository,
  permissionsRepository,
  cameraPort,
}: DashboardPageProps) {
  const {
    overview,
    loading,
    error,
    reload,
    handleProfileSaved,
    handleProfileDeleted,
    handleRoleCreated,
    handleModuleCreated,
    handleModuleDeleted,
    handleRolePermissionSaved,
  } = useSuperadminOverview(dashboardRepository);

  const metrics = overview?.metrics;
  const canViewDashboard =
    !overview ||
    hasEvaluatedPermission(overview.effectivePermissions, "dashboard", "view");

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100">
      <header className="sticky top-0 z-20 border-b border-stone-800 bg-stone-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
              <Coffee className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight">
                  BrewLedger
                </h1>
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300 border border-amber-500/30">
                  Superadmin
                </span>
              </div>
              <p className="text-xs text-stone-400">
                @{user.username ?? "superadmin"} • {getPlatformLabel()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void reload()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-xs font-medium text-stone-200 hover:border-stone-500 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => void signOutUser(authRepository)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-xs font-medium text-stone-200 hover:border-red-500/50 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {error && (
          <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
            <p className="font-semibold">Edge Function Connection Issue</p>
            <p className="mt-1 text-xs text-red-200/80">{error}</p>
          </div>
        )}

        {!canViewDashboard && (
          <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 flex items-center gap-3 text-sm text-amber-200">
            <ShieldAlert className="h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <p className="font-semibold">
                Dashboard View Permission Disabled
              </p>
              <p className="text-xs text-amber-200/80">
                The <code className="px-1 rounded bg-stone-900">Dashboard</code>{" "}
                view permission is turned off for your role. Re-enable it in the
                permission matrix below.
              </p>
            </div>
          </div>
        )}

        {canViewDashboard && (
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <MetricCard
              icon={<Users className="h-4 w-4 text-amber-400" />}
              label="Active / Total Users"
              value={
                metrics
                  ? `${metrics.activeUsersCount} / ${metrics.totalUsers}`
                  : "—"
              }
            />
            <MetricCard
              icon={<KeyRound className="h-4 w-4 text-emerald-400" />}
              label="Roles"
              value={metrics ? String(metrics.rolesCount) : "—"}
            />
            <MetricCard
              icon={<FolderTree className="h-4 w-4 text-sky-400" />}
              label="Modules &amp; Sub-Modules"
              value={metrics ? String(metrics.modulesCount) : "—"}
            />
            <MetricCard
              icon={<Activity className="h-4 w-4 text-violet-400" />}
              label="Audit Events"
              value={metrics ? String(metrics.auditEventsCount) : "—"}
            />
          </section>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <PermissionsMatrixCard
              roles={overview?.roles ?? []}
              modules={overview?.modules ?? []}
              rolePermissions={overview?.rolePermissions ?? []}
              loading={loading}
              permissionsRepository={permissionsRepository}
              onRoleCreated={handleRoleCreated}
              onModuleCreated={handleModuleCreated}
              onModuleDeleted={handleModuleDeleted}
              onRolePermissionSaved={handleRolePermissionSaved}
            />
          </div>

          <div className="space-y-6">
            <ProfileDirectoryCard
              currentUserId={user.id}
              profiles={overview?.profiles ?? []}
              roles={overview?.roles ?? []}
              loading={loading}
              profileRepository={profileRepository}
              cameraPort={cameraPort}
              onProfileSaved={handleProfileSaved}
              onProfileDeleted={handleProfileDeleted}
            />
            <AuditLogCard
              auditLogs={overview?.auditLogs ?? []}
              loading={loading}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
