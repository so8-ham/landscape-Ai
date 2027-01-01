import { useEffect, useState } from "react";
import {
  getAdminSettings,
  updateAdminSettings,
} from "../../services/adminService.js";
import { changeUserPassword } from "../../services/authService.js";
import { TOKEN_STORAGE_KEY } from "../../services/api.js";
import { extractErrorMessage } from "../../utils/formatDate.js";
import { InlineSpinner, PageLoader } from "../../components/common/Loader.jsx";
import { AdminToast } from "../../components/admin/AdminShared.jsx";

const AdminSettings = () => {
  const [admin, setAdmin] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [toast, setToast] = useState({ type: "", text: "" });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
  });

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getAdminSettings();
        setAdmin(data.admin);
        setSettings(data.settings);
      } catch (err) {
        setToast({
          type: "error",
          text: extractErrorMessage(err, "Unable to load settings."),
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const updated = await updateAdminSettings({
        maxFileSizeMb: Number(settings.maxFileSizeMb),
        allowRegistrations: settings.allowRegistrations,
        maintenanceNotice: settings.maintenanceNotice,
      });
      setSettings(updated);
      setToast({ type: "success", text: "Platform settings updated." });
    } catch (err) {
      setToast({ type: "error", text: extractErrorMessage(err) });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      const data = await changeUserPassword(passwordForm);
      if (data?.token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      }
      setPasswordForm({ currentPassword: "", newPassword: "" });
      setToast({ type: "success", text: "Admin password updated." });
    } catch (err) {
      setToast({ type: "error", text: extractErrorMessage(err) });
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) return <PageLoader label="Loading admin settings..." />;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Admin Profile & Security */}
      <div className="space-y-6">
        <div className="rounded-3xl border border-[#E6DFD5] bg-white p-5">
          <h3 className="text-sm font-semibold text-[#111111]">
            Administrator Profile
          </h3>
          <dl className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between">
              <dt className="text-[#666666]">Name</dt>
              <dd className="font-medium text-[#111111]">{admin?.name}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#666666]">Email</dt>
              <dd className="font-medium text-[#111111]">{admin?.email}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#666666]">Role</dt>
              <dd className="font-mono-id font-semibold text-[#438D93]">
                {admin?.role}
              </dd>
            </div>
          </dl>
        </div>

        <form
          onSubmit={handleChangePassword}
          className="space-y-3.5 rounded-3xl border border-[#E6DFD5] bg-white p-5"
        >
          <h3 className="text-sm font-semibold text-[#111111]">
            Change Admin Password
          </h3>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#333333]">
              Current Password
            </label>
            <input
              type="password"
              required
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({
                  ...p,
                  currentPassword: e.target.value,
                }))
              }
              className="min-h-[38px] w-full rounded-xl border border-[#D8D0C5] px-3 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#333333]">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={passwordForm.newPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
              }
              className="min-h-[38px] w-full rounded-xl border border-[#D8D0C5] px-3 text-xs"
            />
          </div>
          <button
            type="submit"
            disabled={savingPassword}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-medium text-white hover:bg-[#2A2A2A] disabled:opacity-60"
          >
            {savingPassword && <InlineSpinner size={13} />}
            <span>Update Password</span>
          </button>
        </form>
      </div>

      {/* Non-Sensitive App Settings */}
      {settings && (
        <form
          onSubmit={handleSaveSettings}
          className="space-y-4 rounded-3xl border border-[#E6DFD5] bg-white p-5"
        >
          <div>
            <h3 className="text-sm font-semibold text-[#111111]">
              Application Configuration
            </h3>
            <p className="mt-0.5 text-xs text-[#666666]">
              Non-sensitive runtime preferences (secrets remain protected on
              the server).
            </p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#333333]">
              Maximum Upload Size (MB)
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={settings.maxFileSizeMb}
              onChange={(e) =>
                setSettings((p) => ({ ...p, maxFileSizeMb: e.target.value }))
              }
              className="min-h-[38px] w-full rounded-xl border border-[#D8D0C5] px-3 text-xs tabular-nums"
            />
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[#E6DFD5] bg-[#FAF7F2] px-3.5 py-2.5">
            <span className="text-xs font-medium text-[#333333]">
              Allow Public Registrations
            </span>
            <input
              type="checkbox"
              checked={Boolean(settings.allowRegistrations)}
              onChange={(e) =>
                setSettings((p) => ({
                  ...p,
                  allowRegistrations: e.target.checked,
                }))
              }
              className="h-4 w-4 rounded border-[#D8D0C5] text-[#438D93]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#333333]">
              Maintenance Notice
            </label>
            <input
              type="text"
              maxLength={300}
              value={settings.maintenanceNotice || ""}
              onChange={(e) =>
                setSettings((p) => ({
                  ...p,
                  maintenanceNotice: e.target.value,
                }))
              }
              placeholder="Optional banner notice for users"
              className="min-h-[38px] w-full rounded-xl border border-[#D8D0C5] px-3 text-xs"
            />
          </div>

          <div className="space-y-1.5 border-t border-[#E6DFD5] pt-3 text-xs text-[#666666]">
            <p>
              Supported MIME Types:{" "}
              <span className="font-mono-id text-[#111111]">
                {(settings.supportedFileTypes || []).join(", ")}
              </span>
            </p>
            <p>
              AI Engine:{" "}
              <span className="font-mono-id text-[#111111]">
                {settings.aiProvider} ({settings.aiModel})
              </span>
            </p>
            <p>
              Environment:{" "}
              <span className="font-mono-id text-[#111111]">
                {settings.environment}
              </span>
            </p>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-medium text-white hover:bg-[#2A2A2A] disabled:opacity-60"
          >
            {savingSettings && <InlineSpinner size={13} />}
            <span>Save Settings</span>
          </button>
        </form>
      )}

      <AdminToast
        toast={toast}
        onDismiss={() => setToast({ type: "", text: "" })}
      />
    </div>
  );
};

export default AdminSettings;
