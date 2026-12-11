import { useState } from "react";
import { Pencil, Power, Shield, Trash2, UserPlus } from "lucide-react";
import type { PhotoCapturePort } from "../../../shared/domain/camera/camera";
import {
  deleteUserProfile,
  setUserProfileStatus,
} from "../application/manageProfiles";
import { ProfileFormModal } from "./ProfileFormModal";
import { Profile } from "../../../shared/domain/profile/entities";
import type { RoleDefinition } from "../../../shared/domain/permission/entities";
import { ProfileManagementRepository } from "../../../shared/domain/profile/repository";

interface ProfileDirectoryCardProps {
  currentUserId: string;
  profiles: readonly Profile[];
  roles: readonly RoleDefinition[];
  loading: boolean;
  profileRepository: ProfileManagementRepository;
  cameraPort: PhotoCapturePort;
  onProfileSaved: (profile: Profile) => void;
  onProfileDeleted: (id: string) => void;
}

export function ProfileDirectoryCard({
  currentUserId,
  profiles,
  roles,
  loading,
  profileRepository,
  cameraPort,
  onProfileSaved,
  onProfileDeleted,
}: ProfileDirectoryCardProps) {
  const [modalProfile, setModalProfile] = useState<Profile | null | undefined>(
    undefined,
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleToggleStatus(profile: Profile) {
    setError(null);
    setBusyId(profile.id);
    const nextStatus = profile.status === "active" ? "inactive" : "active";
    try {
      const updated = await setUserProfileStatus(
        profile.id,
        nextStatus,
        profileRepository,
      );
      onProfileSaved(updated);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update account status.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(profile: Profile) {
    setError(null);
    setBusyId(profile.id);
    try {
      await deleteUserProfile(profile.id, profileRepository);
      onProfileDeleted(profile.id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete profile.",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="rounded-2xl border border-stone-800 bg-stone-900/70 p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-amber-400" />
          <h2 className="text-base font-semibold text-stone-100">
            User Profiles
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setModalProfile(null)}
          className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1.5 text-[11px] font-semibold text-stone-950 hover:bg-amber-400"
        >
          <UserPlus className="h-3.5 w-3.5" />
          Add User
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          {error}
        </div>
      )}

      <div className="space-y-2.5">
        {profiles.map((profile) => {
          const isSelf = profile.id === currentUserId;
          const isBusy = busyId === profile.id;
          const isActive = profile.status === "active";

          return (
            <div
              key={profile.id}
              className="rounded-xl border border-stone-800 bg-stone-950/70 p-3 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  {profile.profile_image ? (
                    <img
                      src={profile.profile_image}
                      alt={profile.username}
                      className="h-9 w-9 shrink-0 rounded-full border border-stone-700 object-cover"
                    />
                  ) : (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-800 text-xs font-semibold text-stone-300">
                      {profile.first_name.charAt(0)}
                      {profile.last_name.charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-stone-100">
                      {formatProfileFullName(profile)}
                    </p>
                    <p className="truncate text-[11px] text-stone-400">
                      @{profile.username}
                      {profile.email ? ` • ${profile.email}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      isActive
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                        : "bg-red-500/15 text-red-300 border border-red-500/30"
                    }`}
                  >
                    {profile.status}
                  </span>
                  <span className="rounded-full bg-stone-800 px-2 py-0.5 text-[10px] font-medium uppercase text-stone-300">
                    {profile.role}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-stone-800/80 pt-2 text-[11px] text-stone-500">
                <span className="truncate">{profile.address}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setModalProfile(profile)}
                    title="Edit profile"
                    className="inline-flex items-center gap-1 rounded-md border border-stone-700 px-2 py-1 text-[10px] text-stone-300 hover:border-stone-500 disabled:opacity-50"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                  {!isSelf && (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleStatus(profile)}
                        title={isActive ? "Deactivate user" : "Activate user"}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] disabled:opacity-50 ${
                          isActive
                            ? "border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
                            : "border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10"
                        }`}
                      >
                        <Power className="h-3 w-3" />
                        {isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDelete(profile)}
                        title="Delete user"
                        className="inline-flex items-center rounded-md border border-red-500/30 p-1 text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {!loading && profiles.length === 0 && (
          <p className="text-xs text-stone-500">No profiles found.</p>
        )}
      </div>

      {modalProfile !== undefined && (
        <ProfileFormModal
          profile={modalProfile}
          roles={roles}
          profileRepository={profileRepository}
          cameraPort={cameraPort}
          onClose={() => setModalProfile(undefined)}
          onSaved={onProfileSaved}
        />
      )}
    </section>
  );
}
