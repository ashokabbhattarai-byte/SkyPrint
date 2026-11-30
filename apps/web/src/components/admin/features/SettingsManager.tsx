"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
  Users,
} from "lucide-react";
import type { AdminAccountSummary, AdminRole, SiteSettings } from "@/types";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminAlert } from "@/components/admin/ui/AdminAlert";
import { AdminFormActions } from "@/components/admin/ui/AdminFormActions";
import { AdminSkeleton } from "@/components/admin/ui/AdminSkeleton";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";
import {
  useAdminSettingsQuery,
  useAdminUsersQuery,
  useCreateUserMutation,
  useDeleteUserMutation,
  useSaveSettingsMutation,
  useUpdateUserMutation,
} from "@/hooks/queries/useAdminData";
import { cn } from "@/lib/utils";

type SettingsTab = "site" | "team";

const ROLE_OPTIONS: AdminRole[] = ["Editor", "Admin", "Owner"];

export function SettingsManager() {
  const [tab, setTab] = useState<SettingsTab>("site");

  const {
    data: fetchedSettings,
    isLoading: loadingSettings,
    error: settingsQueryError,
  } = useAdminSettingsQuery();
  const saveSettingsMutation = useSaveSettingsMutation();

  const {
    data: users = [],
    isLoading: loadingUsers,
    error: usersQueryError,
  } = useAdminUsersQuery();
  const createUserMutation = useCreateUserMutation();
  const updateUserMutation = useUpdateUserMutation();
  const deleteUserMutation = useDeleteUserMutation();

  const [draft, setDraft] = useState<SiteSettings | null>(null);
  const [savedMsg, setSavedMsg] = useState("");
  const [actionError, setActionError] = useState("");

  // New user form state
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<AdminRole>("Editor");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Password reset & confirmation dialogs state
  const [resetUserId, setResetUserId] = useState<string | null>(null);
  const [resetPassword, setResetPassword] = useState("");
  const [confirmSaveSettings, setConfirmSaveSettings] = useState(false);
  const [confirmCreateUser, setConfirmCreateUser] = useState(false);
  const [deleteUserTarget, setDeleteUserTarget] =
    useState<AdminAccountSummary | null>(null);

  const settings = draft ?? fetchedSettings ?? null;
  const setSettings = (next: SiteSettings) => setDraft(next);
  const savingSettings = saveSettingsMutation.isPending;

  const queryError =
    tab === "site" ? settingsQueryError : usersQueryError;
  const error =
    actionError || (queryError instanceof Error ? queryError.message : "");

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setActionError("");
    setSavedMsg("");
    try {
      const saved = await saveSettingsMutation.mutateAsync(settings);
      setDraft(saved);
      setSavedMsg("Site settings saved to PostgreSQL.");
      toast.success("Site settings saved.");
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : "Failed to save settings.";
      setActionError(errMsg);
      toast.error(errMsg);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError("");
    setSavedMsg("");
    try {
      await createUserMutation.mutateAsync({
        name: newName,
        email: newEmail,
        password: newPassword,
        role: newRole,
      });
      setNewName("");
      setNewEmail("");
      setNewPassword("");
      setNewRole("Editor");
      setSavedMsg("Team member account created securely.");
      toast.success("Team member account created.");
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : "Failed to create team account.";
      setActionError(errMsg);
      toast.error(errMsg);
    }
  };

  const handleUpdateUser = async (
    user: AdminAccountSummary,
    payload: { role?: AdminRole; isActive?: boolean; password?: string },
    msg: string
  ) => {
    setActionError("");
    setSavedMsg("");
    try {
      await updateUserMutation.mutateAsync({ id: user.id, payload });
      setSavedMsg(msg);
      toast.success(msg);
      if (payload.password) {
        setResetUserId(null);
        setResetPassword("");
      }
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : "Failed to update team account.";
      setActionError(errMsg);
      toast.error(errMsg);
    }
  };

  const handleDeleteUser = async (user: AdminAccountSummary) => {
    setActionError("");
    setSavedMsg("");
    try {
      await deleteUserMutation.mutateAsync(user.id);
      const msg = `Removed account for ${user.email}.`;
      setSavedMsg(msg);
      toast.success(msg);
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : "Failed to remove account.";
      setActionError(errMsg);
      toast.error(errMsg);
    }
  };

  return (
    <AdminShell
      title="Settings & Team Access"
      subtitle="Manage public studio details, contact information, and multi-user admin access."
      toolbar={
        <div className="space-y-3">
          <AdminAlert variant="error" message={error} />
          <AdminAlert variant="success" message={savedMsg} />

          <div className="flex flex-wrap gap-2 rounded-xl border border-border-subtle bg-surface p-2 shadow-xs">
            <button
              type="button"
              onClick={() => {
                setTab("site");
                setActionError("");
                setSavedMsg("");
              }}
              className={cn(
                "inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors",
                tab === "site"
                  ? "bg-brand-action text-white shadow-xs"
                  : "text-heading hover:bg-surface-subtle"
              )}
            >
              <Globe className="h-4 w-4" />
              <span>Site Configuration</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTab("team");
                setActionError("");
                setSavedMsg("");
              }}
              className={cn(
                "inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors",
                tab === "team"
                  ? "bg-brand-action text-white shadow-xs"
                  : "text-heading hover:bg-surface-subtle"
              )}
            >
              <Users className="h-4 w-4" />
              <span>Team Accounts &amp; Security</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.2 text-[10px] font-bold tabular-nums",
                  tab === "team"
                    ? "bg-white/20 text-white"
                    : "bg-surface-subtle text-body/75"
                )}
              >
                {users.length}
              </span>
            </button>
          </div>
        </div>
      }
    >
      {tab === "site" ? (
        loadingSettings || !settings ? (
          <AdminSkeleton variant="form" />
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setConfirmSaveSettings(true);
            }}
            className="space-y-6"
          >
            {/* 1. Brand & Hero Copy */}
            <section className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs sm:p-6 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-heading">
                  1. Brand &amp; Hero Messaging
                </h2>
                <p className="text-xs text-body/70">
                  Displayed across the header, footer, and homepage hero.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-heading">
                    Company Name
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.companyName}
                    onChange={(e) =>
                      setSettings({ ...settings, companyName: e.target.value })
                    }
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3.5 py-2 text-base text-body sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-heading">
                    Tagline
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.tagline}
                    onChange={(e) =>
                      setSettings({ ...settings, tagline: e.target.value })
                    }
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3.5 py-2 text-base text-body sm:text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-heading">
                    Hero Headline
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.heroTitle}
                    onChange={(e) =>
                      setSettings({ ...settings, heroTitle: e.target.value })
                    }
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3.5 py-2 text-base text-body sm:text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-heading">
                    Hero Subtitle
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={settings.heroSubtitle}
                    onChange={(e) =>
                      setSettings({ ...settings, heroSubtitle: e.target.value })
                    }
                    className="w-full rounded-md border border-border-subtle bg-surface-subtle px-3.5 py-2 text-base text-body sm:text-sm"
                  />
                </div>
              </div>
            </section>

            {/* 2. Contact Numbers & Email */}
            <section className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs sm:p-6 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-heading">
                  2. Contact &amp; WhatsApp
                </h2>
                <p className="text-xs text-body/70">
                  Used for call links, enquiry notifications, and WhatsApp buttons.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-heading">
                    Office Phone
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.phone}
                    onChange={(e) =>
                      setSettings({ ...settings, phone: e.target.value })
                    }
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3.5 py-2 text-base text-body sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-heading">
                    Primary Mobile / WhatsApp
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.mobilePrimary}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        mobilePrimary: e.target.value,
                      })
                    }
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3.5 py-2 text-base text-body sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-heading">
                    Secondary Mobile
                  </label>
                  <input
                    type="text"
                    value={settings.mobileSecondary}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        mobileSecondary: e.target.value,
                      })
                    }
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3.5 py-2 text-base text-body sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-heading">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={settings.email}
                    onChange={(e) =>
                      setSettings({ ...settings, email: e.target.value })
                    }
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3.5 py-2 text-base text-body sm:text-sm"
                  />
                </div>
              </div>
            </section>

            {/* 3. Studio Location */}
            <section className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs sm:p-6 space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-heading">
                  3. Studio Location &amp; Maps
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-heading">
                    Full Studio Address
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.fullAddress}
                    onChange={(e) =>
                      setSettings({ ...settings, fullAddress: e.target.value })
                    }
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3.5 py-2 text-base text-body sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-heading">
                    Google Maps Directions URL
                  </label>
                  <input
                    type="url"
                    required
                    value={settings.googleMapsUrl}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        googleMapsUrl: e.target.value,
                      })
                    }
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3.5 py-2 text-base text-body sm:text-sm"
                  />
                </div>
              </div>

              <AdminFormActions
                saving={savingSettings}
                saveLabel="Save Settings"
                savingLabel="Saving..."
              />
            </section>
          </form>
        )
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left: Add New Team User */}
          <section className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs sm:p-6 xl:col-span-5">
            <div className="flex items-center gap-2.5">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-brand/10 text-brand">
                <UserPlus className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-heading">
                  Add Team User
                </h2>
                <p className="text-xs text-body/70">
                  Passcodes are hashed per-user with scrypt + random salt.
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setConfirmCreateUser(true);
              }}
              className="mt-5 space-y-4"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-heading">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Ramesh Adhikari"
                  className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-heading">
                  Work Email
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="staff@skyprint.com.np"
                  className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-heading">
                  Access Role
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as AdminRole)}
                  className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base font-medium text-heading sm:text-sm"
                >
                  <option value="Editor">
                    Editor (Manage content, gallery &amp; enquiries)
                  </option>
                  <option value="Admin">
                    Admin (Full content + manage Editors &amp; Admins)
                  </option>
                  <option value="Owner">
                    Owner (Full access including Owner roles)
                  </option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-heading">
                  Initial Password (min 8 characters)
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle py-2 pr-10 pl-3 text-base text-body sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((v) => !v)}
                    aria-label={
                      showNewPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-heading"
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={createUserMutation.isPending}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-brand-action px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary disabled:opacity-60"
              >
                <Plus className="h-4 w-4" />
                <span>
                  {createUserMutation.isPending
                    ? "Creating Account..."
                    : "Create Team Account"}
                </span>
              </button>
            </form>
          </section>

          {/* Right: Existing Team Members */}
          <section className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs sm:p-6 xl:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-500/10 text-emerald-700">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-heading">
                    Active Team Accounts
                  </h2>
                  <p className="text-xs text-body/70">
                    Manage roles, reset passwords, or disable access anytime.
                  </p>
                </div>
              </div>
            </div>

            {loadingUsers ? (
              <AdminSkeleton variant="users" count={3} className="mt-4" />
            ) : users.length === 0 ? (
              <p className="mt-4 rounded-lg bg-surface-subtle p-4 text-sm text-body/70">
                No team accounts found.
              </p>
            ) : (
              <div className="mt-5 space-y-3">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className={cn(
                      "rounded-xl border p-4 transition-colors",
                      u.isActive
                        ? "border-border-subtle bg-surface"
                        : "border-border-subtle bg-surface-subtle opacity-75"
                    )}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-display text-sm font-bold text-heading">
                            {u.name}
                          </p>
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                              u.role === "Owner"
                                ? "bg-brand-accent/20 text-heading"
                                : u.role === "Admin"
                                  ? "bg-brand/15 text-brand"
                                  : "bg-slate-100 text-body/80"
                            )}
                          >
                            {u.role}
                          </span>
                          {!u.isActive && (
                            <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700 uppercase">
                              Disabled
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-body/75">
                          {u.email}
                        </p>
                        <p className="mt-1 text-[11px] text-body/55">
                          {u.lastLoginAt
                            ? `Last sign-in: ${new Date(u.lastLoginAt).toLocaleString()}`
                            : "Never signed in yet"}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <select
                          aria-label={`Role for ${u.name}`}
                          value={u.role}
                          onChange={(e) =>
                            void handleUpdateUser(
                              u,
                              { role: e.target.value as AdminRole },
                              `Updated role for ${u.name}.`
                            )
                          }
                          className="min-h-[36px] rounded-md border border-border-subtle bg-surface-subtle px-2.5 text-xs font-semibold text-heading"
                        >
                          {ROLE_OPTIONS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() =>
                            void handleUpdateUser(
                              u,
                              { isActive: !u.isActive },
                              u.isActive
                                ? `Disabled access for ${u.name}.`
                                : `Enabled access for ${u.name}.`
                            )
                          }
                          title={
                            u.isActive ? "Disable account" : "Enable account"
                          }
                          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border-subtle bg-surface-subtle text-heading hover:border-brand"
                        >
                          {u.isActive ? (
                            <UserCheck className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <UserX className="h-4 w-4 text-slate-400" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setResetUserId(resetUserId === u.id ? null : u.id);
                            setResetPassword("");
                          }}
                          title="Reset password"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border-subtle bg-surface-subtle text-heading hover:border-brand"
                        >
                          <KeyRound className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteUserTarget(u)}
                          title="Remove user"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border-subtle bg-surface-subtle text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {resetUserId === u.id && (
                      <div className="mt-3 flex flex-col gap-2 border-t border-border-subtle pt-3 sm:flex-row">
                        <input
                          type="password"
                          minLength={8}
                          value={resetPassword}
                          onChange={(e) => setResetPassword(e.target.value)}
                          placeholder="New password (min 8 chars)"
                          className="min-h-[38px] flex-1 rounded-md border border-border-subtle bg-surface-subtle px-3 text-xs text-body"
                        />
                        <button
                          type="button"
                          disabled={resetPassword.length < 8}
                          onClick={() =>
                            void handleUpdateUser(
                              u,
                              { password: resetPassword },
                              `Password updated for ${u.name}.`
                            )
                          }
                          className="inline-flex min-h-[38px] items-center justify-center rounded-md bg-brand-action px-3.5 text-xs font-semibold text-white hover:bg-brand-secondary disabled:opacity-50"
                        >
                          Save Password
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <ConfirmDialog
        open={confirmSaveSettings}
        onClose={() => setConfirmSaveSettings(false)}
        onConfirm={() => {
          void handleSaveSettings({
            preventDefault: () => {},
          } as React.FormEvent).then(() => setConfirmSaveSettings(false));
        }}
        title="Save Site Settings?"
        description="Update company contact info, studio address, and hero messaging on the live website?"
        confirmLabel="Save Settings"
        loading={savingSettings}
      />

      <ConfirmDialog
        open={confirmCreateUser}
        onClose={() => setConfirmCreateUser(false)}
        onConfirm={() => {
          void handleCreateUser({
            preventDefault: () => {},
          } as React.FormEvent).then(() => setConfirmCreateUser(false));
        }}
        title="Create Team Account?"
        description={`Grant ${newRole} access to "${newName || newEmail}" (${newEmail})?`}
        confirmLabel="Create Account"
        loading={createUserMutation.isPending}
      />

      <ConfirmDialog
        open={Boolean(deleteUserTarget)}
        onClose={() => setDeleteUserTarget(null)}
        onConfirm={() => {
          if (!deleteUserTarget) return;
          void handleDeleteUser(deleteUserTarget).then(() =>
            setDeleteUserTarget(null)
          );
        }}
        title="Remove Team Account?"
        description={`Are you sure you want to permanently remove "${deleteUserTarget?.name ?? ""}" (${deleteUserTarget?.email ?? ""})? They will immediately lose admin access.`}
        confirmLabel="Remove Account"
        variant="danger"
        loading={deleteUserMutation.isPending}
      />
    </AdminShell>
  );
}
