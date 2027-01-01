import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Cpu,
  FileText,
  Globe,
  User as UserIcon,
  Users,
  XCircle,
} from "lucide-react";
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
  PROCESSING: "#438D93",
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
    {
      label: "Total Users",
      value: stats?.totalUsers ?? 0,
      icon: Users,
      accent: true,
    },
    {
      label: "Individual Users",
      value: stats?.individualUsers ?? 0,
      icon: UserIcon,
    },
    {
      label: "Business Users",
      value: stats?.businessUsers ?? 0,
      icon: Briefcase,
    },
    {
      label: "Total Properties",
      value: stats?.totalProperties ?? 0,
      icon: Building2,
    },
    {
      label: "Total Documents",
      value: stats?.totalDocuments ?? 0,
      icon: FileText,
    },
    {
      label: "Total Analyses",
      value: stats?.totalAnalyses ?? 0,
      icon: Cpu,
    },
    {
      label: "Completed Analyses",
      value: stats?.completedAnalyses ?? 0,
      icon: CheckCircle2,
      tone: "text-[#15803D] bg-[#F0FDF4]",
    },
    {
      label: "Processing / Pending",
      value: stats?.processingAnalyses ?? 0,
      icon: Clock,
      tone: "text-[#B45309] bg-[#FFFBEB]",
    },
    {
      label: "Failed Analyses",
      value: stats?.failedAnalyses ?? 0,
      icon: XCircle,
      tone: "text-[#DC2626] bg-[#FEF2F2]",
    },
    {
      label: "Total Findings",
      value: stats?.totalFindings ?? 0,
      icon: AlertTriangle,
    },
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
    <div className="space-y-8 pb-6">
      {/* Header Band */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
            Platform Telemetry
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
            Admin <span className="text-[#438D93]">Overview.</span>
          </h2>
          <p className="mt-1 text-sm text-[#555555]">
            Live user registrations, document processing, risk flags, and audit
            activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/cms"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#E6DFD5] bg-white px-4 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111]"
          >
            <Globe size={14} className="text-[#438D93]" />
            <span>Website CMS</span>
          </Link>
          <Link
            to="/admin/system"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#111111] px-5 text-xs font-medium text-white transition-colors hover:bg-[#2A2A2A]"
          >
            <Activity size={14} />
            <span>System & Backups</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-5 py-3.5 text-xs font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      {/* 10 Statistic Cards */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          const iconClasses = card.accent
            ? "bg-[#111111] text-white"
            : card.tone || "bg-[#EAF4F4] text-[#438D93]";

          return (
            <div
              key={card.label}
              className="rounded-3xl border border-[#E6DFD5] bg-white p-5 transition-colors hover:border-[#D8D0C5]"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-[#666666]">
                  {card.label}
                </span>
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl ${iconClasses}`}
                >
                  <Icon size={16} strokeWidth={1.8} />
                </span>
              </div>
              <span className="mt-3 block text-3xl font-bold tracking-tight text-[#111111] tabular-nums">
                {card.value}
              </span>
            </div>
          );
        })}
      </div>

      {/* Trend Charts */}
      <div className="grid gap-5 lg:grid-cols-3">
        <TrendBarChart
          title="User Registration Trends"
          subtitle="Last 30 days"
          data={charts?.userTrends || []}
          color="#438D93"
        />
        <TrendBarChart
          title="Property Creation Trends"
          subtitle="Last 30 days"
          data={charts?.propertyTrends || []}
          color="#111111"
        />
        <TrendBarChart
          title="Document Upload Trends"
          subtitle="Last 30 days"
          data={charts?.documentTrends || []}
          color="#64748B"
        />
      </div>

      {/* Distribution Charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <DistributionListChart
          title="Analysis Success vs. Failure"
          subtitle="Pipeline outcome breakdown"
          items={analysisOutcomeItems}
        />
        <DistributionListChart
          title="Finding Severity Distribution"
          subtitle="Flagged discrepancy levels"
          items={severityItems}
        />
      </div>

      {/* Recent Activity Grids */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Recent Users */}
        <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#111111]">
              Recently Registered Users
            </h3>
            <Link
              to="/admin/users"
              className="inline-flex items-center gap-1 rounded-full border border-[#E6DFD5] bg-[#FAF7F2] px-3 py-1 text-[11px] font-semibold text-[#111111] hover:border-[#111111]"
            >
              Manage <ArrowRight size={11} />
            </Link>
          </div>
          {(recent?.recentUsers || []).length === 0 ? (
            <p className="text-xs text-[#666666]">No users found.</p>
          ) : (
            <ul className="divide-y divide-[#F0EAE2] text-xs">
              {recent.recentUsers.map((u) => (
                <li
                  key={u._id}
                  className="flex items-center justify-between gap-2 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#111111]">
                      {u.name}
                    </p>
                    <p className="truncate text-[#666666]">{u.email}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#E6DFD5] bg-[#FAF7F2] px-2.5 py-0.5 text-[10px] font-semibold text-[#444444]">
                    {u.accountType}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent Properties */}
        <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#111111]">
              Recently Added Properties
            </h3>
            <Link
              to="/admin/properties"
              className="inline-flex items-center gap-1 rounded-full border border-[#E6DFD5] bg-[#FAF7F2] px-3 py-1 text-[11px] font-semibold text-[#111111] hover:border-[#111111]"
            >
              View all <ArrowRight size={11} />
            </Link>
          </div>
          {(recent?.recentProperties || []).length === 0 ? (
            <p className="text-xs text-[#666666]">No properties found.</p>
          ) : (
            <ul className="divide-y divide-[#F0EAE2] text-xs">
              {recent.recentProperties.map((p) => (
                <li
                  key={p._id}
                  className="flex items-center justify-between gap-2 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#111111]">
                      {p.propertyName}
                    </p>
                    <p className="truncate text-[#666666]">
                      {p.district}, {p.state} • {p.userId?.email}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getStatusBadgeClasses(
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
        <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#111111]">
              Recent Document Uploads
            </h3>
            <Link
              to="/admin/documents"
              className="inline-flex items-center gap-1 rounded-full border border-[#E6DFD5] bg-[#FAF7F2] px-3 py-1 text-[11px] font-semibold text-[#111111] hover:border-[#111111]"
            >
              Monitor <ArrowRight size={11} />
            </Link>
          </div>
          {(recent?.recentDocuments || []).length === 0 ? (
            <p className="text-xs text-[#666666]">No documents found.</p>
          ) : (
            <ul className="divide-y divide-[#F0EAE2] text-xs">
              {recent.recentDocuments.map((d) => (
                <li
                  key={d._id}
                  className="flex items-center justify-between gap-2 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#111111]">
                      {d.documentName}
                    </p>
                    <p className="truncate text-[#666666]">
                      {d.propertyId?.propertyName || "Property"} • OCR{" "}
                      {d.ocrStatus}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getStatusBadgeClasses(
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
        <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#111111]">
              Recent Analyses
            </h3>
            <Link
              to="/admin/analyses"
              className="inline-flex items-center gap-1 rounded-full border border-[#E6DFD5] bg-[#FAF7F2] px-3 py-1 text-[11px] font-semibold text-[#111111] hover:border-[#111111]"
            >
              Monitor <ArrowRight size={11} />
            </Link>
          </div>
          {(recent?.recentAnalyses || []).length === 0 ? (
            <p className="text-xs text-[#666666]">No analyses found.</p>
          ) : (
            <ul className="divide-y divide-[#F0EAE2] text-xs">
              {recent.recentAnalyses.map((a) => (
                <li
                  key={a._id}
                  className="flex items-center justify-between gap-2 py-3"
                >
                  <div className="min-w-0">
                    <p className="font-mono-id truncate font-semibold text-[#111111]">
                      {a.analysisNumber}
                    </p>
                    <p className="truncate text-[#666666]">
                      {a.propertyId?.propertyName || "Property"}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tabular-nums ${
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
      <div className="overflow-hidden rounded-3xl border border-[#E6DFD5] bg-white">
        <div className="flex items-center justify-between px-6 py-5">
          <div>
            <h3 className="text-sm font-bold text-[#111111]">
              Recent System & Admin Activity
            </h3>
            <p className="text-xs text-[#666666]">
              Latest auditable administrative events across the platform.
            </p>
          </div>
          <Link
            to="/admin/activity-logs"
            className="inline-flex items-center gap-1 rounded-full border border-[#E6DFD5] bg-[#FAF7F2] px-3.5 py-1.5 text-xs font-semibold text-[#111111] hover:border-[#111111]"
          >
            Full audit log <ArrowRight size={12} />
          </Link>
        </div>

        {(recent?.recentAdminLogs || []).length === 0 ? (
          <p className="px-6 pb-6 text-xs text-[#666666]">
            No administrative actions recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#F0EAE2] text-left text-xs">
              <thead className="bg-[#FAF7F2] text-[11px] font-semibold uppercase tracking-wider text-[#666666]">
                <tr>
                  <th className="px-6 py-3">Admin</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Outcome</th>
                  <th className="px-6 py-3">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE2]">
                {recent.recentAdminLogs.map((log) => (
                  <tr
                    key={log._id}
                    className="transition-colors hover:bg-[#FAF7F2]/60"
                  >
                    <td className="px-6 py-3.5 font-semibold text-[#111111]">
                      {log.adminId?.name || "Admin"}
                    </td>
                    <td className="font-mono-id px-4 py-3.5 text-[#333333]">
                      {log.actionType}
                    </td>
                    <td className="px-4 py-3.5 text-[#555555]">
                      {log.targetType}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getStatusBadgeClasses(
                          log.outcome === "SUCCESS" ? "COMPLETED" : "FAILED"
                        )}`}
                      >
                        {log.outcome}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-[#666666] tabular-nums">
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
