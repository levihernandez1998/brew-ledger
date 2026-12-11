import { useState, type FormEvent } from "react";
import { FolderTree, KeyRound, Plus, ShieldAlert, Trash2 } from "lucide-react";
import {
  createPermissionModuleUseCase,
  createRoleUseCase,
  deletePermissionModuleUseCase,
  updateRolePermissionUseCase,
} from "../application/managePermissions";
import { RoleDefinition } from "../../../shared/domain/permission/entities";
import type { ModuleNode } from "../../../shared/domain/permission/entities";
import type { PermissionAction } from "../../../shared/domain/permission/entities";
import type { PermissionFlags } from "../../../shared/domain/permission/entities";
import type { PermissionLevel } from "../../../shared/domain/permission/entities";
import type { RolePermission } from "../../../shared/domain/permission/entities";
import {
  ACTION_TO_FLAG_KEY,
  evaluatePermissionTree,
} from "../../../shared/domain/permission/evaluator";
import type { PermissionsRepository } from "../../../shared/domain/permission/repository";
import type { EvaluatedPermissionNode } from "../../../shared/domain/permission/entities";

interface PermissionsMatrixCardProps {
  roles: readonly RoleDefinition[];
  modules: readonly ModuleNode[];
  rolePermissions: readonly RolePermission[];
  loading: boolean;
  permissionsRepository: PermissionsRepository;
  onRoleCreated: (role: RoleDefinition) => void;
  onModuleCreated: (module: ModuleNode) => void;
  onModuleDeleted: (id: string) => void;
  onRolePermissionSaved: (permission: RolePermission) => void;
}

export function PermissionsMatrixCard({
  roles,
  modules,
  rolePermissions,
  loading,
  permissionsRepository,
  onRoleCreated,
  onModuleCreated,
  onModuleDeleted,
  onRolePermissionSaved,
}: PermissionsMatrixCardProps) {
  const [selectedRole, setSelectedRole] = useState<string>("superadmin");
  const [showAddModule, setShowAddModule] = useState(false);
  const [showAddRole, setShowAddRole] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Add Role form
  const [roleName, setRoleName] = useState("");
  const [roleDescription, setRoleDescription] = useState("");

  // Add Module / Sub-Module form
  const [moduleName, setModuleName] = useState("");
  const [moduleLevel, setModuleLevel] = useState<PermissionLevel>("module");
  const [parentId, setParentId] = useState<string>("");
  const [selectedActions, setSelectedActions] = useState<PermissionAction[]>([
    "view",
  ]);

  const activeRoleCode = roles.some((r) => r.code === selectedRole)
    ? selectedRole
    : (roles[0]?.code ?? "superadmin");

  const parentModules = modules.filter(
    (m) => m.level === "module" && m.parent_id === null,
  );
  const evaluatedTree = evaluatePermissionTree(
    modules,
    rolePermissions,
    activeRoleCode,
  );

  async function handleToggleFlag(
    node: EvaluatedPermissionNode,
    action: PermissionAction,
    parentBlocked: boolean,
  ) {
    if (parentBlocked) return;
    if (action !== "view" && !node.effective.can_view) return;

    setError(null);
    const flagKey = ACTION_TO_FLAG_KEY[action];
    const nextFlags: PermissionFlags = {
      ...node.raw,
      [flagKey]: !node.raw[flagKey],
    };

    if (action === "view" && !nextFlags.can_view) {
      nextFlags.can_add = false;
      nextFlags.can_edit = false;
      nextFlags.can_delete = false;
      nextFlags.can_access = false;
    }

    const opKey = `${activeRoleCode}:${node.module.id}:${action}`;
    setBusyKey(opKey);
    try {
      const saved = await updateRolePermissionUseCase(
        {
          roleCode: activeRoleCode,
          module: node.module,
          flags: nextFlags,
        },
        permissionsRepository,
      );
      onRolePermissionSaved(saved);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update permission.",
      );
    } finally {
      setBusyKey(null);
    }
  }

  async function handleCreateRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusyKey("create-role");
    try {
      const created = await createRoleUseCase(
        { code: "", name: roleName, description: roleDescription },
        permissionsRepository,
      );
      onRoleCreated(created);
      setSelectedRole(created.code);
      setRoleName("");
      setRoleDescription("");
      setShowAddRole(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create role.");
    } finally {
      setBusyKey(null);
    }
  }

  async function handleCreateModule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusyKey("create-module");
    try {
      const created = await createPermissionModuleUseCase(
        {
          parent_id: moduleLevel === "sub_module" ? parentId : null,
          code: "",
          name: moduleName,
          level: moduleLevel,
          available_actions: selectedActions,
          sort_order: modules.length + 1,
        },
        permissionsRepository,
      );
      onModuleCreated(created);
      setModuleName("");
      setModuleLevel("module");
      setParentId("");
      setSelectedActions(["view"]);
      setShowAddModule(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create module.");
    } finally {
      setBusyKey(null);
    }
  }

  async function handleDeleteModule(mod: ModuleNode) {
    setError(null);
    setBusyKey(`delete:${mod.id}`);
    try {
      await deletePermissionModuleUseCase(mod.id, permissionsRepository);
      onModuleDeleted(mod.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete module.");
    } finally {
      setBusyKey(null);
    }
  }

  function toggleAvailableAction(action: PermissionAction) {
    if (action === "view") return;
    setSelectedActions((prev) =>
      prev.includes(action)
        ? prev.filter((item) => item !== action)
        : [...prev, action],
    );
  }

  return (
    <section className="rounded-2xl border border-stone-800 bg-stone-900/70 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-amber-400" />
          <div>
            <h2 className="text-base font-semibold text-stone-100">
              Role &amp; Module Permissions
            </h2>
            <p className="text-xs text-stone-400">
              View gates all actions and child sub-modules. Disabling parent
              View locks all children.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddRole((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-xl border border-stone-700 bg-stone-950 px-3 py-1.5 text-xs font-medium text-stone-200 hover:border-stone-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Role
          </button>
          <button
            type="button"
            onClick={() => setShowAddModule((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-semibold text-stone-950 hover:bg-amber-400"
          >
            <FolderTree className="h-3.5 w-3.5" />
            Module / Sub-Module
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-xs text-red-200">
          {error}
        </div>
      )}

      {showAddRole && (
        <form
          onSubmit={handleCreateRole}
          className="grid grid-cols-1 gap-2 rounded-xl border border-stone-800 bg-stone-950/70 p-3.5 sm:grid-cols-3"
        >
          <input
            type="text"
            required
            value={roleName}
            onChange={(e) => setRoleName(e.target.value)}
            placeholder="Role Name (e.g., Inventory Manager)"
            className="rounded-lg border border-stone-700 bg-stone-950 px-3 py-1.5 text-xs text-stone-100 focus:border-amber-500 focus:outline-none"
          />
          <input
            type="text"
            value={roleDescription}
            onChange={(e) => setRoleDescription(e.target.value)}
            placeholder="Optional description"
            className="rounded-lg border border-stone-700 bg-stone-950 px-3 py-1.5 text-xs text-stone-100 focus:border-amber-500 focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddRole(false)}
              className="rounded-lg border border-stone-700 px-3 py-1.5 text-xs text-stone-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busyKey === "create-role"}
              className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-stone-950 disabled:opacity-50"
            >
              Save Role
            </button>
          </div>
        </form>
      )}

      {showAddModule && (
        <form
          onSubmit={handleCreateModule}
          className="rounded-xl border border-stone-800 bg-stone-950/70 p-3.5 space-y-3"
        >
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <select
              value={moduleLevel}
              onChange={(e) =>
                setModuleLevel(e.target.value as PermissionLevel)
              }
              className="rounded-lg border border-stone-700 bg-stone-950 px-3 py-1.5 text-xs text-stone-100 focus:border-amber-500 focus:outline-none"
            >
              <option value="module">Module (Parent)</option>
              <option value="sub_module">Sub-Module (Child)</option>
            </select>

            {moduleLevel === "sub_module" ? (
              <select
                required
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="rounded-lg border border-stone-700 bg-stone-950 px-3 py-1.5 text-xs text-stone-100 focus:border-amber-500 focus:outline-none"
              >
                <option value="">Select Parent Module...</option>
                {parentModules.map((parent) => (
                  <option key={parent.id} value={parent.id}>
                    {parent.name}
                  </option>
                ))}
              </select>
            ) : (
              <div className="flex items-center text-[11px] text-stone-500 px-1">
                Top-level parent feature
              </div>
            )}

            <input
              type="text"
              required
              value={moduleName}
              onChange={(e) => setModuleName(e.target.value)}
              placeholder={
                moduleLevel === "module"
                  ? "e.g., Inventory"
                  : "e.g., Ingredient"
              }
              className="rounded-lg border border-stone-700 bg-stone-950 px-3 py-1.5 text-xs text-stone-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-300">
              <span className="text-[11px] text-stone-400">
                Supported Actions:
              </span>
              {ALL_PERMISSION_ACTIONS.map((action) => {
                const checked =
                  action === "view" || selectedActions.includes(action);
                return (
                  <label
                    key={action}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] cursor-pointer ${
                      checked
                        ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
                        : "border-stone-700 text-stone-400"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={action === "view"}
                      onChange={() => toggleAvailableAction(action)}
                      className="accent-amber-500"
                    />
                    {action}
                  </label>
                );
              })}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowAddModule(false)}
                className="rounded-lg border border-stone-700 px-3 py-1.5 text-xs text-stone-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyKey === "create-module"}
                className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-stone-950 disabled:opacity-50"
              >
                Add {moduleLevel === "module" ? "Module" : "Sub-Module"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Role Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-stone-800 pb-3">
        {roles.map((role) => {
          const isSelected = role.code === activeRoleCode;
          return (
            <button
              key={role.code}
              type="button"
              onClick={() => setSelectedRole(role.code)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                isSelected
                  ? "bg-amber-500 text-stone-950 font-semibold"
                  : "border border-stone-800 bg-stone-950 text-stone-300 hover:border-stone-600"
              }`}
            >
              {role.name}
            </button>
          );
        })}
      </div>

      {/* Hierarchical Module / Sub-Module Matrix */}
      {loading && modules.length === 0 ? (
        <p className="text-sm text-stone-400">Loading permissions matrix...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-800 text-[11px] uppercase tracking-wider text-stone-400">
                <th className="py-2 pr-3">Module / Sub-Module</th>
                {ALL_PERMISSION_ACTIONS.map((action) => (
                  <th key={action} className="px-2 py-2 text-center">
                    {action}
                  </th>
                ))}
                <th className="py-2 pl-2 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/70">
              {evaluatedTree.map((parentNode) => (
                <FragmentRows
                  key={parentNode.module.id}
                  parentNode={parentNode}
                  activeRoleCode={activeRoleCode}
                  busyKey={busyKey}
                  onToggleFlag={handleToggleFlag}
                  onDeleteModule={handleDeleteModule}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

interface FragmentRowsProps {
  parentNode: EvaluatedPermissionNode;
  activeRoleCode: string;
  busyKey: string | null;
  onToggleFlag: (
    node: EvaluatedPermissionNode,
    action: PermissionAction,
    parentBlocked: boolean,
  ) => Promise<void>;
  onDeleteModule: (mod: ModuleNode) => Promise<void>;
}

function FragmentRows({
  parentNode,
  activeRoleCode,
  busyKey,
  onToggleFlag,
  onDeleteModule,
}: FragmentRowsProps) {
  const parentBlocked = !parentNode.effective.can_view;

  return (
    <>
      <PermissionRow
        node={parentNode}
        isChild={false}
        parentBlocked={false}
        activeRoleCode={activeRoleCode}
        busyKey={busyKey}
        onToggleFlag={onToggleFlag}
        onDeleteModule={onDeleteModule}
      />
      {parentNode.children.map((childNode) => (
        <PermissionRow
          key={childNode.module.id}
          node={childNode}
          isChild
          parentBlocked={parentBlocked}
          activeRoleCode={activeRoleCode}
          busyKey={busyKey}
          onToggleFlag={onToggleFlag}
          onDeleteModule={onDeleteModule}
        />
      ))}
    </>
  );
}

interface PermissionRowProps {
  node: EvaluatedPermissionNode;
  isChild: boolean;
  parentBlocked: boolean;
  activeRoleCode: string;
  busyKey: string | null;
  onToggleFlag: (
    node: EvaluatedPermissionNode,
    action: PermissionAction,
    parentBlocked: boolean,
  ) => Promise<void>;
  onDeleteModule: (mod: ModuleNode) => Promise<void>;
}

function PermissionRow({
  node,
  isChild,
  parentBlocked,
  activeRoleCode,
  busyKey,
  onToggleFlag,
  onDeleteModule,
}: PermissionRowProps) {
  const available = new Set(node.module.available_actions);

  return (
    <tr className={isChild ? "bg-stone-950/40" : "bg-stone-900/40"}>
      <td className="py-2.5 pr-3">
        <div className={`flex items-center gap-2 ${isChild ? "pl-6" : ""}`}>
          <span
            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
              isChild
                ? "bg-stone-800 text-stone-300"
                : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
            }`}
          >
            {isChild ? "Sub" : "Module"}
          </span>
          <div>
            <p
              className={`font-medium ${parentBlocked ? "text-stone-500 line-through" : "text-stone-100"}`}
            >
              {node.module.name}
            </p>
            {parentBlocked && (
              <p className="inline-flex items-center gap-1 text-[10px] text-amber-400/80">
                <ShieldAlert className="h-3 w-3" />
                Disabled because parent View is off
              </p>
            )}
          </div>
        </div>
      </td>

      {ALL_PERMISSION_ACTIONS.map((action) => {
        if (!available.has(action)) {
          return (
            <td key={action} className="px-2 py-2.5 text-center text-stone-600">
              —
            </td>
          );
        }

        const flagKey = ACTION_TO_FLAG_KEY[action];
        const effectiveChecked = node.effective[flagKey];
        const disabledByView = action !== "view" && !node.effective.can_view;
        const isDisabled =
          parentBlocked ||
          disabledByView ||
          busyKey === `${activeRoleCode}:${node.module.id}:${action}`;

        return (
          <td key={action} className="px-2 py-2.5 text-center">
            <input
              type="checkbox"
              checked={effectiveChecked}
              disabled={isDisabled}
              aria-label={`${node.module.name} ${action}`}
              onChange={() => void onToggleFlag(node, action, parentBlocked)}
              className="h-4 w-4 accent-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
            />
          </td>
        );
      })}

      <td className="py-2.5 pl-2 text-right">
        {node.module.code !== "dashboard" ? (
          <button
            type="button"
            disabled={busyKey === `delete:${node.module.id}`}
            onClick={() => void onDeleteModule(node.module)}
            title={`Delete ${node.module.name}`}
            className="inline-flex items-center rounded-md border border-red-500/30 p-1 text-red-300 hover:bg-red-500/10 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        ) : (
          <span className="text-[10px] text-stone-500">Default</span>
        )}
      </td>
    </tr>
  );
}
