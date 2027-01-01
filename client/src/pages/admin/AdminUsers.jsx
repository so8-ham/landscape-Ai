import { useCallback, useEffect, useState } from "react";
import { Eye, Search, X } from "lucide-react";
import {
  getAdminUserById,
  getAdminUsers,
  updateAdminUserRole,
  updateAdminUserStatus,
} from "../../services/adminService.js";
import useAuth from "../../hooks/useAuth.js";
import {
  extractErrorMessage,
  formatDate,
  getStatusBadgeClasses,
} from "../../utils/formatDate.js";
import { TableSkeleton } from "../../components/common/Loader.jsx";
import {
  AdminPagination,
  AdminToast,
  ConfirmDialog,
} from "../../components/admin/AdminShared.jsx";

const AdminUsers = () => {
  const { user: currentAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState({ type: "", text: "" });

  const [filters, setFilters] = useState({
    search: "",
    accountType: "",
    isActive: "",
    role: "",
    page: 1,
  });

  const [detailModal, setDetailModal] = useState(null);
  const [statusConfirm, setStatusConfirm] = useState(null);
  const [roleModal, setRoleModal] = useState(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getAdminUsers({ ...filters, limit: 12 });
      setUsers(res.users || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load users."));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleInspect = async (userId) => {
    try {
      const data = await getAdminUserById(userId);
      setDetailModal(data);
    } catch (err) {
      setToast({ type: "error", text: extractErrorMessage(err) });
    }
  };

  const handleToggleStatus = async () => {
    if (!statusConfirm) return;
    setBusy(true);
    try {
      await updateAdminUserStatus(statusConfirm._id, {
        isActive: !statusConfirm.isActive,
        reason,
      });
      setStatusConfirm(null);
      setReason("");
      setToast({
        type: "success",
        text: `User account ${
          !statusConfirm.isActive ? "activated" : "deactivated"
        }.`,
      });
      await loadUsers();
    } catch (err) {
      setToast({ type: "error", text: extractErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  const handleRoleSave = async () => {
    if (!roleModal) return;
    setBusy(true);
    try {
      await updateAdminUserRole(roleModal.user._id, {
        role: roleModal.newRole,
        reason,
      });
      setRoleModal(null);
      setReason("");
      setToast({ type: "success", text: "User role updated." });
      await loadUsers();
    } catch (err) {
      setToast({ type: "error", text: extractErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-3xl border border-[#E6DFD5] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search
            size={15}
            strokeWidth={1.6}
            className="pointer-events-none absolute left-3 top-3 text-[#9A9287]"
          />
          <input
            type="text"
            value={filters.search}
            onChange={(e) =>
              setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))
            }
            placeholder="Search name or email..."
            className="min-h-[38px] w-full rounded-xl border border-[#D8D0C5] py-1.5 pl-9 pr-3 text-xs focus:border-[#438D93] focus:outline-none"
          />
        </div>

        <select
          value={filters.accountType}
          onChange={(e) =>
            setFilters((p) => ({ ...p, accountType: e.target.value, page: 1 }))
          }
          className="min-h-[38px] rounded-xl border border-[#D8D0C5] bg-white px-3 text-xs focus:border-[#438D93] focus:outline-none"
        >
          <option value="">All Account Types</option>
          <option value="INDIVIDUAL">Individual</option>
          <option value="BUSINESS">Business</option>
        </select>

        <select
          value={filters.isActive}
          onChange={(e) =>
            setFilters((p) => ({ ...p, isActive: e.target.value, page: 1 }))
          }
          className="min-h-[38px] rounded-xl border border-[#D8D0C5] bg-white px-3 text-xs focus:border-[#438D93] focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="true">Active</option>
          <option value="false">Deactivated</option>
        </select>

        <select
          value={filters.role}
          onChange={(e) =>
            setFilters((p) => ({ ...p, role: e.target.value, page: 1 }))
          }
          className="min-h-[38px] rounded-xl border border-[#D8D0C5] bg-white px-3 text-xs focus:border-[#438D93] focus:outline-none"
        >
          <option value="">All Roles</option>
          <option value="USER">USER</option>
          <option value="ADMIN">ADMIN</option>
          <option value="SUPER_ADMIN">SUPER_ADMIN</option>
        </select>
      </div>

      {error && (
        <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#DC2626]">
          {error}
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={6} />
      ) : users.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D8D0C5] bg-white p-10 text-center text-xs text-[#666666]">
          No users match the selected filters.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-[#E6DFD5] bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#F0EAE2] text-left text-xs">
              <thead className="bg-[#FAF7F2] font-medium text-[#666666]">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Account Type</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Properties</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE2]">
                {users.map((u) => {
                  const isSelf = u._id === currentAdmin?._id;
                  return (
                    <tr key={u._id} className="hover:bg-[#FAF7F2]">
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#111111]">{u.name}</p>
                        <p className="text-[#666666]">{u.email}</p>
                      </td>
                      <td className="px-4 py-3 text-[#333333]">
                        {u.accountType}
                        {u.businessName ? ` (${u.businessName})` : ""}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono-id rounded border border-[#E6DFD5] bg-[#FAF7F2] px-2 py-0.5 text-[11px] font-medium text-[#333333]">
                          {u.role}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[#666666] tabular-nums">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
                            u.isActive ? "COMPLETED" : "FAILED"
                          )}`}
                        >
                          {u.isActive ? "Active" : "Deactivated"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-[#111111] tabular-nums">
                        {u.propertyCount ?? 0}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleInspect(u._id)}
                            title="View user details"
                            className="rounded border border-[#E6DFD5] p-1.5 text-[#555555] hover:bg-[#FAF7F2]"
                          >
                            <Eye size={14} strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => {
                              setReason("");
                              setStatusConfirm(u);
                            }}
                            className="rounded border border-[#E6DFD5] px-2.5 py-1 text-[11px] font-medium text-[#333333] hover:bg-[#FAF7F2] disabled:opacity-40"
                          >
                            {u.isActive ? "Deactivate" : "Activate"}
                          </button>
                          {currentAdmin?.role === "SUPER_ADMIN" && (
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => {
                                setReason("");
                                setRoleModal({ user: u, newRole: u.role });
                              }}
                              className="rounded border border-[#438D93] bg-[#EAF4F4] px-2.5 py-1 text-[11px] font-medium text-[#438D93] hover:bg-[#CCFBF1] disabled:opacity-40"
                            >
                              Role
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AdminPagination
        pagination={pagination}
        onPageChange={(page) => setFilters((p) => ({ ...p, page }))}
      />

      {/* Detail Modal */}
      {detailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4">
          <div className="w-full max-w-lg rounded-3xl border border-[#E6DFD5] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#E6DFD5] pb-3">
              <h3 className="text-sm font-semibold text-[#111111]">
                User Profile — {detailModal.user.name}
              </h3>
              <button
                type="button"
                onClick={() => setDetailModal(null)}
                className="rounded p-1 text-[#666666] hover:bg-[#FAF7F2]"
              >
                <X size={16} />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#666666]">Email:</span>{" "}
                <span className="font-medium">{detailModal.user.email}</span>
              </div>
              <div>
                <span className="text-[#666666]">Role:</span>{" "}
                <span className="font-mono-id font-medium">
                  {detailModal.user.role}
                </span>
              </div>
              <div>
                <span className="text-[#666666]">Properties:</span>{" "}
                <span className="font-semibold tabular-nums">
                  {detailModal.user.propertyCount}
                </span>
              </div>
              <div>
                <span className="text-[#666666]">Documents:</span>{" "}
                <span className="font-semibold tabular-nums">
                  {detailModal.user.documentCount}
                </span>
              </div>
              <div>
                <span className="text-[#666666]">Analyses:</span>{" "}
                <span className="font-semibold tabular-nums">
                  {detailModal.user.analysisCount}
                </span>
              </div>
              <div>
                <span className="text-[#666666]">Joined:</span>{" "}
                <span className="tabular-nums">
                  {formatDate(detailModal.user.createdAt)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(statusConfirm)}
        title={`${statusConfirm?.isActive ? "Deactivate" : "Activate"} Account`}
        message={`Confirm ${
          statusConfirm?.isActive ? "deactivating" : "activating"
        } ${statusConfirm?.email}?`}
        confirmLabel={statusConfirm?.isActive ? "Deactivate" : "Activate"}
        danger={Boolean(statusConfirm?.isActive)}
        busy={busy}
        onConfirm={handleToggleStatus}
        onCancel={() => setStatusConfirm(null)}
      >
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Optional audit reason"
          className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs focus:border-[#438D93] focus:outline-none"
        />
      </ConfirmDialog>

      <ConfirmDialog
        open={Boolean(roleModal)}
        title="Update User Role"
        message={`Change role for ${roleModal?.user?.email}`}
        confirmLabel="Update Role"
        busy={busy}
        onConfirm={handleRoleSave}
        onCancel={() => setRoleModal(null)}
      >
        <div className="space-y-2.5">
          <select
            value={roleModal?.newRole || "USER"}
            onChange={(e) =>
              setRoleModal((p) => ({ ...p, newRole: e.target.value }))
            }
            className="w-full rounded-xl border border-[#D8D0C5] bg-white px-3 py-2 text-xs"
          >
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
            <option value="SUPER_ADMIN">SUPER_ADMIN</option>
          </select>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason for role change"
            className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
          />
        </div>
      </ConfirmDialog>

      <AdminToast
        toast={toast}
        onDismiss={() => setToast({ type: "", text: "" })}
      />
    </div>
  );
};

export default AdminUsers;
