import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Download, Printer, ShieldCheck } from "lucide-react";
import {
  downloadReportBlob,
  getAnalysisById,
  getAnalysisFindings,
  prepareReport,
} from "../services/analysisService.js";
import { getPropertyById } from "../services/propertyService.js";
import useAuth from "../hooks/useAuth.js";
import {
  extractErrorMessage,
  formatDateTime,
  formatDocumentType,
  getRiskBadgeClasses,
  LEGAL_DISCLAIMER,
} from "../utils/formatDate.js";
import { InlineSpinner, PageLoader } from "../components/common/Loader.jsx";

const Report = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [reportMeta, setReportMeta] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [property, setProperty] = useState(null);
  const [findings, setFindings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadReport = async () => {
      try {
        const [meta, analysisRes, findingsRes] = await Promise.all([
          prepareReport(id),
          getAnalysisById(id),
          getAnalysisFindings(id),
        ]);
        setReportMeta(meta);
        setAnalysis(analysisRes.analysis);
        setFindings(findingsRes.findings || []);

        const propId =
          analysisRes.analysis?.propertyId?._id ||
          analysisRes.analysis?.propertyId;
        if (propId) {
          const propRes = await getPropertyById(propId);
          setProperty(propRes.property);
        }
      } catch (err) {
        setError(extractErrorMessage(err, "Unable to load due diligence report."));
      } finally {
        setLoading(false);
      }
    };
    loadReport();
  }, [id]);

  const handleDownloadPdf = async () => {
    setDownloading(true);
    setError("");
    try {
      await downloadReportBlob(id, analysis?.analysisNumber || id);
    } catch (err) {
      setError(extractErrorMessage(err, "PDF download failed."));
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <PageLoader label="Preparing report preview..." />;

  if (!analysis) {
    return (
      <div className="rounded-lg border border-[#FECACA] bg-white p-6 text-sm text-[#DC2626]">
        {error || "Report unavailable."}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/analyses/${id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A]"
        >
          <ArrowLeft size={14} strokeWidth={1.6} />
          <span>Back to Analysis</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#D1D5DB] bg-white px-3.5 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC]"
          >
            <Printer size={14} strokeWidth={1.5} />
            <span>Print View</span>
          </button>

          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadPdf}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#0F766E] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#115E59] disabled:opacity-60"
          >
            {downloading ? (
              <InlineSpinner size={14} />
            ) : (
              <Download size={14} strokeWidth={1.75} />
            )}
            <span>{downloading ? "Generating PDF..." : "Download PDF Report"}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      {/* Printable Dossier Sheet */}
      <div className="rounded-lg border border-[#E5E7EB] bg-white p-6 sm:p-8">
        {/* Report Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E7EB] pb-5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#0F766E] text-white">
              <ShieldCheck size={18} strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">
                PropertyGuard AI — Due Diligence Brief
              </h2>
              <p className="text-xs text-[#64748B]">Verify Before You Invest.</p>
            </div>
          </div>

          <div className="text-left text-xs sm:text-right">
            <p className="font-mono-id font-semibold text-[#0F172A]">
              {reportMeta?.reportNumber || `REP-${analysis.analysisNumber}`}
            </p>
            <p className="mt-0.5 text-[#64748B] tabular-nums">
              Generated: {formatDateTime(reportMeta?.generatedAt || new Date())}
            </p>
          </div>
        </div>

        {/* Score Summary */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Prototype Risk Indicator
            </span>
            <p className="mt-1 text-2xl font-bold text-[#0F172A] tabular-nums">
              {analysis.riskScore ?? 0} / 100
            </p>
          </div>
          <span
            className={`rounded border px-3 py-1 text-xs font-semibold ${getRiskBadgeClasses(
              analysis.riskLevel
            )}`}
          >
            {analysis.riskLevel} RISK
          </span>
        </div>

        {/* Property & Account Details */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <h3 className="border-b border-[#E5E7EB] pb-1.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
              Property Information
            </h3>
            <dl className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Name:</dt>
                <dd className="text-right font-medium text-[#0F172A]">
                  {property?.propertyName || analysis.propertyId?.propertyName}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Location:</dt>
                <dd className="text-right text-[#0F172A]">
                  {property
                    ? `${property.district}, ${property.state}`
                    : "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Survey / Plot:</dt>
                <dd className="font-mono-id text-right text-[#0F172A]">
                  {[property?.surveyNumber, property?.plotNumber]
                    .filter(Boolean)
                    .join(" / ") || "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Supplied Owner:</dt>
                <dd className="text-right text-[#0F172A]">
                  {property?.currentOwnerName || "—"}
                </dd>
              </div>
            </dl>
          </div>

          <div>
            <h3 className="border-b border-[#E5E7EB] pb-1.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
              Account & Documents
            </h3>
            <dl className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Requested By:</dt>
                <dd className="text-right font-medium text-[#0F172A]">
                  {user?.name}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Email:</dt>
                <dd className="text-right text-[#0F172A]">{user?.email}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Documents Analysed:</dt>
                <dd className="text-right font-medium text-[#0F172A] tabular-nums">
                  {analysis.totalDocuments}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#64748B]">Total Findings:</dt>
                <dd className="text-right font-medium text-[#0F172A] tabular-nums">
                  {analysis.totalFindings}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Analysed Document List */}
        {Array.isArray(analysis.documentIds) && analysis.documentIds.length > 0 && (
          <div className="mt-6">
            <h3 className="border-b border-[#E5E7EB] pb-1.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
              Analysed Document Set
            </h3>
            <ul className="mt-2.5 divide-y divide-[#F1F5F9] text-xs">
              {analysis.documentIds.map((doc, idx) => (
                <li
                  key={doc._id || idx}
                  className="flex flex-wrap items-center justify-between gap-2 py-2"
                >
                  <span className="font-medium text-[#0F172A]">
                    {idx + 1}. {doc.documentName}
                  </span>
                  <span className="text-[#64748B]">
                    {formatDocumentType(doc.documentType)} • OCR {doc.ocrStatus}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Executive Summary */}
        <div className="mt-6 space-y-2">
          <h3 className="border-b border-[#E5E7EB] pb-1.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Analysis Summary
          </h3>
          <p className="text-xs leading-relaxed text-[#334155]">
            {analysis.comparisonSummary}
          </p>
          {analysis.aiSummary && (
            <p className="text-xs leading-relaxed text-[#475569]">
              {analysis.aiSummary}
            </p>
          )}
        </div>

        {/* Findings List */}
        <div className="mt-6 space-y-3">
          <h3 className="border-b border-[#E5E7EB] pb-1.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Findings ({findings.length})
          </h3>
          {findings.length === 0 ? (
            <p className="text-xs text-[#15803D]">
              No discrepancies or missing-document flags detected.
            </p>
          ) : (
            <div className="space-y-3">
              {findings.map((f, idx) => (
                <div
                  key={f._id || idx}
                  className="rounded-md border border-[#E5E7EB] p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#0F172A]">
                      {idx + 1}. {f.title}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${getRiskBadgeClasses(
                        f.severity
                      )}`}
                    >
                      {f.severity} (+{f.scoreContribution ?? 0} pts)
                    </span>
                  </div>
                  <p className="mt-1.5 text-[#334155]">{f.description}</p>
                  {f.recommendation && (
                    <p className="mt-1.5 font-medium text-[#0F766E]">
                      Suggested Action: {f.recommendation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Disclaimer */}
        <div className="mt-7 rounded-md border border-[#FECACA] bg-[#FEF2F2] p-4 text-[11px] leading-relaxed text-[#7F1D1D]">
          <strong className="block text-[#991B1B]">Legal Disclaimer</strong>
          {reportMeta?.disclaimer || LEGAL_DISCLAIMER}
        </div>
      </div>
    </div>
  );
};

export default Report;
