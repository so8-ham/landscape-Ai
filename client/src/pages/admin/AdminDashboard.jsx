import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getAdminDashboardCharts,
  getAdminDashboardStats,
  getAdminRecentActivity,
} from "../../services/adminService.js";
import {
  extractErrorMessage,
  formatDateTime,
  getRiskBadgeClasses,
  getStatusBadgeClasses,
} from "../../utils/formatDate.js";
import { PageLoader } from "../../components/common/Loader.jsx";
import {
  DistributionListChart,
  TrendBarChart,
} from "../../components/admin/AdminCharts.jsx";

const SEVERITY_CHART_COLORS = {
  CRITICAL: "#991B1B",
  HIGH: "#DC2626",
  MEDIUM: "#D97706",
  LOW: "#15803D",
};

const ANALYSIS_STATUS_COLORS = {
  COMPLETED: "#15803D",
  PROCESSING: "#0F766E",
  PENDING: "#64748B",
  FAILED: "#DC2626",
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [recent, setRecent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [statsData, chartsData, recentData] = await Promise.all([
          getAdminDashboardStats(),
          getAdminDashboardCharts(),
          getAdminRecentActivity(),
        ]);
        setStats(statsData);
        setCharts(chartsData);
        setRecent(recentData);
      } catch (err) {
        setError(extractErrorMessage(err, "Failed to load admin dashboard."));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) return <PageLoader label="Loading platform telemetry..." />;

  const statCards = [
    { label: "Total Users", value: stats?.totalUsers ?? 0 },
    { label: "Individual Users", value: stats?.individualUsers ?? 0 },
    { label: "Business Users", value: stats?.businessUsers ?? 0 },
    { label: "Total Properties", value: stats?.totalProperties ?? 0 },
    { label: "Total Documents", value: stats?.totalDocuments ?? 0 },
    { label: "Total Analyses", value: stats?.totalAnalyses ?? 0 },
    { label: "Completed Analyses", value: stats?.completedAnalyses ?? 0 },
    { label: "Processing / Pending", value: stats?.processingAnalyses ?? 0 },
    { label: "Failed Analyses", value: stats?.failedAnalyses ?? 0 },
    { label: "Total Findings", value: stats?.totalFindings ?? 0 },
  ];

  const analysisOutcomeItems = (charts?.analysisOutcomeDistribution || []).map(
    (item) => ({
      label: item.status,
      count: item.count,
      color: ANALYSIS_STATUS_COLORS[item.status] || "#475569",
    })
  );

  const severityItems = (charts?.findingSeverityDistribution || []).map(
    (item) => ({
      label: item.severity,
      count: item.count,
      color: SEVERITY_CHART_COLORS[item.severity] || "#475569",
    })
  );

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      {/* 10 Statistic Cards */}
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-lg border border-[#E5E7EB] bg-white p-4"
          >
            <span className="block text-xs font-medium text-[#64748B]">
              {card.label}
            </span>
            <span className="mt-1.5 block text-2xl font-bold text-[#0F172A] tabular-nums">
              {card.value}
            </span>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <TrendBarChart
          title="User Registration Trends"
          subtitle="Last 30 days"
          data={charts?.userTrends || []}
          color="#0F766E"
        />
        <TrendBarChart
          title="Property Creation Trends"
          subtitle="Last 30 days"
          data={charts?.propertyTrends || []}
          color="#1E3A5F"
        />
        <TrendBarChart
          title="Document Upload Trends"
          subtitle="Last 30 days"
          data={charts?.documentTrends || []}
          color="#334155"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <DistributionListChart
          title="Analysis Success vs. Failure"
          items={analysisOutcomeItems}
        />
        <DistributionListChart
          title="Finding Severity Distribution"
          items={severityItems}
        />
      </div>

      {/* Recent Activity Grids */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent Users */}
        <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Recently Registered Users
            </h3>
            <Link
              to="/admin/users"
              className="text-xs font-medium text-[#0F766E] hover:underline"
            >
              Manage →
            </Link>
          </div>
          {(recent?.recentUsers || []).length === 0 ? (
            <p className="text-xs text-[#64748B]">No users found.</p>
          ) : (
            <ul className="divide-y divide-[#F1F5F9] text-xs">
              {recent.recentUsers.map((u) => (
                <li
                  key={u._id}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#0F172A]">
                      {u.name}
                    </p>
                    <p className="truncate text-[#64748B]">{u.email}</p>
                  </div>
                  <span className="shrink-0 rounded border border-[#E5E7EB] bg-[#F8FAFC] px-2 py-0.5 text-[10px] font-medium text-[#475569]">
                    {u.accountType}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent Properties */}
        <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Recently Added Properties
            </h3>
            <Link
              to="/admin/properties"
              className="text-xs font-medium text-[#0F766E] hover:underline"
            >
              View all →
            </Link>
          </div>
          {(recent?.recentProperties || []).length === 0 ? (
            <p className="text-xs text-[#64748B]">No properties found.</p>
          ) : (
            <ul className="divide-y divide-[#F1F5F9] text-xs">
              {recent.recentProperties.map((p) => (
                <li
                  key={p._id}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#0F172A]">
                      {p.propertyName}
                    </p>
                    <p className="truncate text-[#64748B]">
                      {p.district}, {p.state} • {p.userId?.email}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded border px-2 py-0.5 text-[10px] font-medium ${getStatusBadgeClasses(
                      p.status
                    )}`}
                  >
                    {p.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent Documents */}
        <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Recent Document Uploads
            </h3>
            <Link
              to="/admin/documents"
              className="text-xs font-medium text-[#0F766E] hover:underline"
            >
              Monitor →
            </Link>
          </div>
          {(recent?.recentDocuments || []).length === 0 ? (
            <p className="text-xs text-[#64748B]">No documents found.</p>
          ) : (
            <ul className="divide-y divide-[#F1F5F9] text-xs">
              {recent.recentDocuments.map((d) => (
                <li
                  key={d._id}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#0F172A]">
                      {d.documentName}
                    </p>
                    <p className="truncate text-[#64748B]">
                      {d.propertyId?.propertyName || "Property"} • OCR{" "}
                      {d.ocrStatus}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded border px-2 py-0.5 text-[10px] font-medium ${getStatusBadgeClasses(
                      d.processingStatus
                    )}`}
                  >
                    {d.processingStatus}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent Analyses */}
        <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Recent Analyses
            </h3>
            <Link
              to="/admin/analyses"
              className="text-xs font-medium text-[#0F766E] hover:underline"
            >
              Monitor →
            </Link>
          </div>
          {(recent?.recentAnalyses || []).length === 0 ? (
            <p className="text-xs text-[#64748B]">No analyses found.</p>
          ) : (
            <ul className="divide-y divide-[#F1F5F9] text-xs">
              {recent.recentAnalyses.map((a) => (
                <li
                  key={a._id}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="font-mono-id truncate font-medium text-[#0F172A]">
                      {a.analysisNumber}
                    </p>
                    <p className="truncate text-[#64748B]">
                      {a.propertyId?.propertyName || "Property"}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded border px-2 py-0.5 text-[10px] font-semibold tabular-nums ${
                      a.riskLevel
                        ? getRiskBadgeClasses(a.riskLevel)
                        : getStatusBadgeClasses(a.analysisStatus)
                    }`}
                  >
                    {a.riskLevel
                      ? `${a.riskScore}/100 ${a.riskLevel}`
                      : a.analysisStatus}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Admin Activity Logs */}
      <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            Recent System & Admin Activity
          </h3>
          <Link
            to="/admin/activity-logs"
            className="text-xs font-medium text-[#0F766E] hover:underline"
          >
            Full audit log →
          </Link>
        </div>

        {(recent?.recentAdminLogs || []).length === 0 ? (
          <p className="text-xs text-[#64748B]">
            No administrative actions recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#E5E7EB] text-left text-xs">
              <thead className="bg-[#F8FAFC] text-[#64748B]">
                <tr>
                  <th className="px-3 py-2">Admin</th>
                  <th className="px-3 py-2">Action</th>
                  <th className="px-3 py-2">Target</th>
                  <th className="px-3 py-2">Outcome</th>
                  <th className="px-3 py-2">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {recent.recentAdminLogs.map((log) => (
                  <tr key={log._id}>
                    <td className="px-3 py-2 font-medium text-[#0F172A]">
                      {log.adminId?.name || "Admin"}
                    </td>
                    <td className="font-mono-id px-3 py-2 text-[#334155]">
                      {log.actionType}
                    </td>
                    <td className="px-3 py-2 text-[#475569]">
                      {log.targetType}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-medium ${getStatusBadgeClasses(
                          log.outcome === "SUCCESS" ? "COMPLETED" : "FAILED"
                        )}`}
                      >
                        {log.outcome}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-[#64748B] tabular-nums">
                      {formatDateTime(log.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
