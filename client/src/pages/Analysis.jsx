import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, FileText } from "lucide-react";
import {
  getAnalysisById,
  getAnalysisFindings,
  prepareReport,
} from "../services/analysisService.js";
import {
  extractErrorMessage,
  formatDateTime,
} from "../utils/formatDate.js";
import RiskScore from "../components/analysis/RiskScore.jsx";
import RiskFinding from "../components/analysis/RiskFinding.jsx";
import ComparisonResult from "../components/analysis/ComparisonResult.jsx";
import { InlineSpinner, PageLoader } from "../components/common/Loader.jsx";

const SEVERITY_FILTERS = [
  { key: "ALL", label: "All" },
  { key: "CRITICAL", label: "Critical" },
  { key: "HIGH", label: "High" },
  { key: "MEDIUM", label: "Medium" },
  { key: "LOW", label: "Low" },
];

const Analysis = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [analysis, setAnalysis] = useState(null);
  const [findings, setFindings] = useState([]);
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [preparingReport, setPreparingReport] = useState(false);
  const [error, setError] = useState("");

  const loadAnalysis = useCallback(async () => {
    try {
      const [analysisRes, findingsRes] = await Promise.all([
        getAnalysisById(id),
        getAnalysisFindings(id),
      ]);
      setAnalysis(analysisRes.analysis);
      setFindings(findingsRes.findings || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to load analysis details."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadAnalysis();
  }, [loadAnalysis]);

  const handleOpenReport = async () => {
    setPreparingReport(true);
    setError("");
    try {
      await prepareReport(id);
      navigate(`/reports/${id}`);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to prepare report."));
    } finally {
      setPreparingReport(false);
    }
  };

  if (loading) return <PageLoader label="Loading your property check..." />;

  if (!analysis) {
    return (
      <div className="rounded-3xl border border-[#FECACA] bg-white p-6 text-sm text-[#DC2626]">
        {error || "Analysis not found."}
      </div>
    );
  }

  const property = analysis.propertyId;
  const filteredFindings =
    severityFilter === "ALL"
      ? findings
      : findings.filter((f) => f.severity === severityFilter);

  return (
    <div className="space-y-7 pb-8">
      {/* Editorial Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            to={property?._id ? `/properties/${property._id}` : "/properties"}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DFD5] bg-white px-3.5 py-1.5 text-xs font-medium text-[#444444] transition-colors hover:border-[#111111] hover:text-[#111111]"
          >
            <ArrowLeft size={13} strokeWidth={1.8} />
            <span>
              Back to {property?.propertyName || "Property Dossier"}
            </span>
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
              Property Check <span className="text-[#438D93]">Summary.</span>
            </h2>
            <span className="font-mono-id rounded-full border border-[#E6DFD5] bg-white px-3 py-1 text-[11px] font-medium text-[#555555]">
              {analysis.analysisNumber}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#666666] tabular-nums">
            Checked {analysis.totalDocuments} document(s) •{" "}
            {formatDateTime(analysis.completedAt || analysis.updatedAt)}
          </p>
        </div>

        {analysis.analysisStatus === "COMPLETED" && (
          <button
            type="button"
            disabled={preparingReport}
            onClick={handleOpenReport}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111111] px-6 text-xs font-semibold text-white transition-colors hover:bg-[#2A2A2A] disabled:opacity-60"
          >
            {preparingReport ? (
              <InlineSpinner size={14} />
            ) : (
              <FileText size={15} strokeWidth={1.8} />
            )}
            <span>Download PDF Report</span>
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-5 py-3.5 text-xs font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      <RiskScore analysis={analysis} />

      <ComparisonResult analysis={analysis} />

      {/* Findings Section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#111111]">
              Items to Review ({filteredFindings.length})
            </h3>
            <p className="text-xs text-[#666666]">
              Tap any card below to see exact details and where we found it.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-full border border-[#E6DFD5] bg-white p-1">
            {SEVERITY_FILTERS.map((sev) => (
              <button
                key={sev.key}
                type="button"
                onClick={() => setSeverityFilter(sev.key)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  severityFilter === sev.key
                    ? "bg-[#111111] text-white"
                    : "text-[#555555] hover:bg-[#FAF7F2]"
                }`}
              >
                {sev.label}
              </button>
            ))}
          </div>
        </div>

        {filteredFindings.length === 0 ? (
          <div className="rounded-3xl border border-[#E6DFD5] bg-white px-6 py-12 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0FDF4] text-[#15803D]">
              <CheckCircle2 size={24} strokeWidth={1.8} />
            </span>
            <p className="mt-3 text-base font-bold text-[#111111]">
              No items in this category
            </p>
            <p className="mt-1 text-xs text-[#666666]">
              {findings.length === 0
                ? "We found no issues across the uploaded documents."
                : "Select 'All' to see every flagged item."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredFindings.map((finding, idx) => (
              <RiskFinding key={finding._id} finding={finding} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Analysis;
