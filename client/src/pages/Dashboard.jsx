import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Plus,
} from "lucide-react";
import useAuth from "../hooks/useAuth.js";
import { getProperties } from "../services/propertyService.js";
import { extractErrorMessage, LEGAL_DISCLAIMER } from "../utils/formatDate.js";
import StatsCard from "../components/dashboard/StatsCard.jsx";
import RecentProperties from "../components/dashboard/RecentProperties.jsx";
import { TableSkeleton } from "../components/common/Loader.jsx";

const Dashboard = () => {
  const { user } = useAuth();
  const [properties, setProperties] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const res = await getProperties({ limit: 20, page: 1 });
        setProperties(res.properties || []);
        setTotalCount(res.pagination?.total ?? (res.properties?.length || 0));
      } catch (err) {
        setError(extractErrorMessage(err, "Failed to load dashboard data."));
      } finally {
        setLoading(false);
      }
    };
    fetchOverview();
  }, []);

  const analyzedCount = properties.filter((p) => p.status === "ANALYZED").length;
  const draftCount = properties.filter(
    (p) => p.status === "DRAFT" || p.status === "PROCESSING"
  ).length;
  const elevatedRiskCount = properties.filter((p) => {
    const lvl = p.latestAnalysisId?.riskLevel;
    return lvl === "HIGH" || lvl === "CRITICAL";
  }).length;

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Action */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0F172A]">
            Welcome back, {user?.name?.split(" ")[0]}
          </h2>
          <p className="mt-0.5 text-sm text-[#475569]">
            Monitor property dossiers, document extractions, and flagged title
            discrepancies.
          </p>
        </div>

        <Link
          to="/properties/new"
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#111111] px-5 py-2 text-sm font-medium text-white hover:bg-[#2A2A2A]"
        >
          <Plus size={16} strokeWidth={1.75} />
          <span>New Property Dossier</span>
        </Link>
      </div>

      {error && (
        <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          label="Total Properties"
          value={loading ? "—" : totalCount}
          hint="Active & archived dossiers"
          icon={Building2}
        />
        <StatsCard
          label="Analysed"
          value={loading ? "—" : analyzedCount}
          hint="Completed risk assessments"
          icon={CheckCircle2}
        />
        <StatsCard
          label="Pending Review"
          value={loading ? "—" : draftCount}
          hint="Draft or in-progress dossiers"
          icon={Clock}
        />
        <StatsCard
          label="High / Critical Flags"
          value={loading ? "—" : elevatedRiskCount}
          hint="Dossiers requiring legal follow-up"
          icon={AlertTriangle}
        />
      </div>

      {/* Recent Properties */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            Recent Property Dossiers
          </h3>
          <Link
            to="/properties"
            className="text-xs font-medium text-[#0F766E] hover:underline"
          >
            View all properties
          </Link>
        </div>

        {loading ? (
          <TableSkeleton rows={4} />
        ) : (
          <RecentProperties properties={properties.slice(0, 6)} />
        )}
      </div>

      {/* Legal Notice */}
      <div className="rounded-md border border-[#E5E7EB] bg-white px-4 py-3 text-xs leading-relaxed text-[#64748B]">
        {LEGAL_DISCLAIMER}
      </div>
    </div>
  );
};

export default Dashboard;
