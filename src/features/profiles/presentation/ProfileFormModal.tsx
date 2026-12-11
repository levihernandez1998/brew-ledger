import { useState, type FormEvent } from "react";
import { Camera, Loader2, X } from "lucide-react";
import { captureReceiptPhoto } from "../../common/capturePhoto";
import type { PhotoCapturePort } from "../../../shared/domain/camera/camera";
import type { UserRole, UserStatus } from "../../auth/domain/entities";
import type { RoleDefinition } from "../../permissions/domain/entities";
import {
  createUserProfile,
  updateUserProfile,
} from "../application/manageProfiles";
import type { Profile, ProfileFormValues, SexOption } from "../domain/entities";
import type { ProfileManagementRepository } from "../domain/repository";

interface ProfileFormModalProps {
  profile: Profile | null;
  roles: readonly RoleDefinition[];
  profileRepository: ProfileManagementRepository;
  cameraPort: PhotoCapturePort;
  onClose: () => void;
  onSaved: (profile: Profile) => void;
}

function buildInitialValues(profile: Profile | null): ProfileFormValues {
  if (!profile) {
    return {
      username: "",
      password: "",
      last_name: "",
      first_name: "",
      middle_name: "",
      suffix: "",
      email: "",
      contact_number: "",
      address: "",
      sex: "male",
      birthdate: "",
      place_of_birth: "",
      profile_image: "",
      role: "staff",
      status: "active",
    };
  }

  return {
    username: profile.username,
    last_name: profile.last_name,
    first_name: profile.first_name,
    middle_name: profile.middle_name ?? "",
    suffix: profile.suffix ?? "",
    email: profile.email ?? "",
    contact_number: profile.contact_number ?? "",
    address: profile.address,
    sex: profile.sex,
    birthdate: profile.birthdate,
    place_of_birth: profile.place_of_birth ?? "",
    profile_image: profile.profile_image ?? "",
    role: profile.role,
    status: profile.status,
  };
}

export function ProfileFormModal({
  profile,
  roles,
  profileRepository,
  cameraPort,
  onClose,
  onSaved,
}: ProfileFormModalProps) {
  const isCreate = profile === null;
  const [values, setValues] = useState<ProfileFormValues>(() =>
    buildInitialValues(profile),
  );
  const [saving, setSaving] = useState(false);
  const [capturingPhoto, setCapturingPhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function setField<K extends keyof ProfileFormValues>(
    field: K,
    value: ProfileFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
  }

  async function handleCaptureAvatar() {
    setError(null);
    setCapturingPhoto(true);
    try {
      const captured = await captureReceiptPhoto("camera", cameraPort);
      setField("profile_image", captured.dataUrl);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Camera capture cancelled.";
      if (!msg.toLowerCase().includes("cancel")) {
        setError(msg);
      }
    } finally {
      setCapturingPhoto(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const saved = isCreate
        ? await createUserProfile(values, profileRepository)
        : await updateUserProfile(profile.id, values, profileRepository);
      onSaved(saved);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl border border-stone-800 bg-stone-900 p-5 shadow-2xl space-y-4 my-auto">
        <div className="flex items-center justify-between border-b border-stone-800 pb-3">
          <div>
            <h2 className="text-base font-semibold text-stone-100">
              {isCreate
                ? "Create User Profile"
                : `Edit Profile (@${profile.username})`}
            </h2>
            <p className="text-xs text-stone-400">
              Fields marked with * are required.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-800 hover:text-stone-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-xs text-red-200">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          <div>
            <label className="mb-1 block text-xs text-stone-400">
              Username *
            </label>
            <input
              type="text"
              required
              minLength={3}
              pattern="[A-Za-z0-9_]{3,}"
              title="Minimum 3 characters: letters, numbers, and underscores (_) only, no spaces."
              value={values.username}
              onChange={(e) => setField("username", e.target.value)}
              placeholder="j_delacruz"
              className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          {isCreate ? (
            <div>
              <label className="mb-1 block text-xs text-stone-400">
                Password *
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={values.password ?? ""}
                onChange={(e) => setField("password", e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-xs text-stone-400">
                Email (optional)
              </label>
              <input
                type="email"
                value={values.email}
                onChange={(e) => setField("email", e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs text-stone-400">
              Last Name *
            </label>
            <input
              type="text"
              required
              value={values.last_name}
              onChange={(e) => setField("last_name", e.target.value)}
              className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-stone-400">
              First Name *
            </label>
            <input
              type="text"
              required
              value={values.first_name}
              onChange={(e) => setField("first_name", e.target.value)}
              className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-stone-400">
              Middle Name (optional)
            </label>
            <input
              type="text"
              value={values.middle_name}
              onChange={(e) => setField("middle_name", e.target.value)}
              className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-stone-400">
              Suffix (optional)
            </label>
            <input
              type="text"
              value={values.suffix}
              onChange={(e) => setField("suffix", e.target.value)}
              placeholder="Jr., III, etc."
              className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          {isCreate && (
            <div>
              <label className="mb-1 block text-xs text-stone-400">
                Email (optional)
              </label>
              <input
                type="email"
                value={values.email}
                onChange={(e) => setField("email", e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs text-stone-400">
              Contact Number (optional)
            </label>
            <input
              type="tel"
              value={values.contact_number}
              onChange={(e) => setField("contact_number", e.target.value)}
              placeholder="+63 9XX XXX XXXX"
              className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-stone-400">
              Address *
            </label>
            <input
              type="text"
              required
              value={values.address}
              onChange={(e) => setField("address", e.target.value)}
              className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-stone-400">Sex *</label>
            <select
              value={values.sex}
              onChange={(e) => setField("sex", e.target.value as SexOption)}
              className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs text-stone-400">
              Birthdate *
            </label>
            <input
              type="date"
              required
              value={values.birthdate}
              onChange={(e) => setField("birthdate", e.target.value)}
              className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-stone-400">
              Place of Birth (optional)
            </label>
            <input
              type="text"
              value={values.place_of_birth}
              onChange={(e) => setField("place_of_birth", e.target.value)}
              className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs text-stone-400">Role</label>
              <select
                value={values.role}
                onChange={(e) => setField("role", e.target.value as UserRole)}
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
              >
                {(roles.length > 0
                  ? roles
                  : [
                      { code: "staff", name: "Staff" },
                      { code: "admin", name: "Admin" },
                      { code: "superadmin", name: "Superadmin" },
                    ]
                ).map((role) => (
                  <option key={role.code} value={role.code}>
                    {role.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-stone-400">
                Status
              </label>
              <select
                value={values.status}
                onChange={(e) =>
                  setField("status", e.target.value as UserStatus)
                }
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-amber-500 focus:outline-none"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="sm:col-span-2 flex items-center gap-3">
            <div className="flex-1">
              <label className="mb-1 block text-xs text-stone-400">
                Profile Image URL / Data (optional)
              </label>
              <input
                type="text"
                value={values.profile_image}
                onChange={(e) => setField("profile_image", e.target.value)}
                placeholder="Capture with camera or paste image URL"
                className="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-xs text-stone-100 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <button
              type="button"
              disabled={capturingPhoto}
              onClick={() => void handleCaptureAvatar()}
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-xs font-medium text-stone-200 hover:border-amber-500"
            >
              {capturingPhoto ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Camera className="h-3.5 w-3.5" />
              )}
              Photo
            </button>
          </div>

          <div className="sm:col-span-2 flex items-center justify-end gap-2 pt-2 border-t border-stone-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-700 px-4 py-2 text-xs font-medium text-stone-300 hover:bg-stone-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-stone-950 hover:bg-amber-400 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {isCreate ? "Create Profile" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
