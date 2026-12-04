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

const SEVERITY_FILTERS = ["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"];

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

  if (loading) return <PageLoader label="Loading audit results..." />;

  if (!analysis) {
    return (
      <div className="rounded-lg border border-[#FECACA] bg-white p-6 text-sm text-[#DC2626]">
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            to={property?._id ? `/properties/${property._id}` : "/properties"}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A]"
          >
            <ArrowLeft size={14} strokeWidth={1.6} />
            <span>
              Back to {property?.propertyName || "Property Dossier"}
            </span>
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-[#0F172A]">
              Due Diligence Audit
            </h2>
            <span className="font-mono-id rounded border border-[#E5E7EB] bg-white px-2.5 py-0.5 text-xs font-medium text-[#475569]">
              {analysis.analysisNumber}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#64748B] tabular-nums">
            Analysed {analysis.totalDocuments} document(s) • Completed{" "}
            {formatDateTime(analysis.completedAt || analysis.updatedAt)}
          </p>
        </div>

        {analysis.analysisStatus === "COMPLETED" && (
          <button
            type="button"
            disabled={preparingReport}
            onClick={handleOpenReport}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#0F766E] px-4 py-2 text-xs font-medium text-white hover:bg-[#115E59] disabled:opacity-60"
          >
            {preparingReport ? (
              <InlineSpinner size={14} />
            ) : (
              <FileText size={15} strokeWidth={1.6} />
            )}
            <span>Preview & Download PDF Report</span>
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      <RiskScore analysis={analysis} />

      <ComparisonResult analysis={analysis} />

      {/* Findings Section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-[#0F172A]">
            Detected Risk Indicators ({filteredFindings.length})
          </h3>

          <div className="flex flex-wrap gap-1.5">
            {SEVERITY_FILTERS.map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`rounded-md border px-3 py-1 text-xs font-medium transition-colors ${
                  severityFilter === sev
                    ? "border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]"
                    : "border-[#E5E7EB] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>

        {filteredFindings.length === 0 ? (
          <div className="rounded-lg border border-[#E5E7EB] bg-white px-6 py-10 text-center">
            <CheckCircle2
              size={24}
              strokeWidth={1.5}
              className="mx-auto text-[#15803D]"
            />
            <p className="mt-2.5 text-sm font-medium text-[#0F172A]">
              No findings in this filter
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              {findings.length === 0
                ? "Automated cross-checks found no discrepancies across the submitted documents."
                : "Select 'ALL' to view all flagged items."}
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
