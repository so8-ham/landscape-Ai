import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Plus,
  Scale,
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

  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <div className="space-y-8 pb-6">
      {/* Editorial Greeting & Quick Action */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
            Workspace Overview
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
            Welcome back, <span className="text-[#438D93]">{firstName}.</span>
          </h2>
          <p className="mt-1 text-sm text-[#555555]">
            Monitor property dossiers, document extractions, and flagged title
            discrepancies.
          </p>
        </div>

        <Link
          to="/properties/new"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111111] px-6 text-sm font-medium text-white transition-colors hover:bg-[#2A2A2A]"
        >
          <Plus size={16} strokeWidth={1.9} />
          <span>New Property Dossier</span>
        </Link>
      </div>

      {error && (
        <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-5 py-3.5 text-xs font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      {/* Metrics */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          label="Total Properties"
          value={loading ? "—" : totalCount}
          hint="Active & archived dossiers"
          icon={Building2}
          accent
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
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#111111]">
              Recent Property Dossiers
            </h3>
            <p className="text-xs text-[#666666]">
              Quick access to your latest uploaded records and risk scores.
            </p>
          </div>
          <Link
            to="/properties"
            className="inline-flex items-center gap-1 rounded-full border border-[#E6DFD5] bg-white px-4 py-1.5 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111]"
          >
            <span>View all</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {loading ? (
          <TableSkeleton rows={4} />
        ) : (
          <RecentProperties properties={properties.slice(0, 6)} />
        )}
      </div>

      {/* Legal Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#E6DFD5] bg-white px-5 py-4 text-xs leading-relaxed text-[#555555]">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F4] text-[#438D93]">
          <Scale size={15} strokeWidth={1.8} />
        </span>
        <p className="pt-0.5">{LEGAL_DISCLAIMER}</p>
      </div>
    </div>
  );
};

export default Dashboard;
