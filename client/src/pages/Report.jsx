import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Download,
  FileText,
  Lightbulb,
  Printer,
  Scale,
  ShieldCheck,
} from "lucide-react";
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

const VERDICT_LABEL = {
  LOW: "Looks Good — Low Risk",
  MODERATE: "Needs a Closer Look",
  HIGH: "Caution — Important Issues Found",
  CRITICAL: "Stop & Verify Before Proceeding",
};

const BAR_COLORS = {
  LOW: "bg-[#15803D]",
  MODERATE: "bg-[#D97706]",
  HIGH: "bg-[#DC2626]",
  CRITICAL: "bg-[#991B1B]",
};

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
      <div className="rounded-3xl border border-[#FECACA] bg-white p-6 text-sm text-[#DC2626]">
        {error || "Report unavailable."}
      </div>
    );
  }

  const score = Math.min(100, Math.max(0, analysis.riskScore ?? 0));
  const level = analysis.riskLevel || "LOW";

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10">
      {/* Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/analyses/${id}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DFD5] bg-white px-4 py-1.5 text-xs font-medium text-[#444444] transition-colors hover:border-[#111111] hover:text-[#111111]"
        >
          <ArrowLeft size={13} strokeWidth={1.8} />
          <span>Back to Summary</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#D8D0C5] bg-white px-4 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
          >
            <Printer size={14} strokeWidth={1.7} />
            <span>Print View</span>
          </button>

          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadPdf}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#111111] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#2A2A2A] disabled:opacity-60"
          >
            {downloading ? (
              <InlineSpinner size={14} />
            ) : (
              <Download size={14} strokeWidth={1.9} />
            )}
            <span>{downloading ? "Generating PDF..." : "Download PDF"}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-5 py-3.5 text-xs font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      {/* Printable Editorial Brief Sheet */}
      <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6 shadow-xs sm:p-10">
        {/* Branded Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F0EAE2] pb-6">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#111111] text-white">
              <ShieldCheck size={21} strokeWidth={2} className="text-[#72B7BD]" />
            </span>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[#111111]">
                PropertyGuard AI<span className="text-[#438D93]">.</span>
              </h2>
              <p className="text-xs text-[#666666]">
                Property Due Diligence Brief • Verify Before You Invest
              </p>
            </div>
          </div>

          <div className="text-left text-xs sm:text-right">
            <p className="font-mono-id inline-block rounded-full bg-[#FAF7F2] px-3 py-1 text-[11px] font-semibold text-[#111111]">
              {reportMeta?.reportNumber || `REP-${analysis.analysisNumber}`}
            </p>
            <p className="mt-1.5 text-[#666666] tabular-nums">
              Generated {formatDateTime(reportMeta?.generatedAt || new Date())}
            </p>
          </div>
        </div>

        {/* Plain-Language Score Banner */}
        <div className="mt-6 rounded-2xl border border-[#E6DFD5] bg-[#FAF7F2] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#438D93]">
                Overall Risk Score
              </span>
              <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                <span className="text-3xl font-bold text-[#111111] tabular-nums">
                  {score}
                  <span className="text-base font-normal text-[#777777]">
                    {" "}
                    / 100
                  </span>
                </span>
                <span className="text-sm font-semibold text-[#333333]">
                  — {VERDICT_LABEL[level] || "Review Required"}
                </span>
              </div>
            </div>
            <span
              className={`rounded-full border px-3.5 py-1 text-xs font-bold uppercase tracking-wide ${getRiskBadgeClasses(
                level
              )}`}
            >
              {level} Risk
            </span>
          </div>

          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#E6DFD5]">
            <div
              className={`h-full rounded-full ${BAR_COLORS[level] || "bg-[#438D93]"}`}
              style={{ width: `${Math.max(4, score)}%` }}
            />
          </div>
        </div>

        {/* Property & Account Cards */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#F0EAE2] bg-[#FAF7F2]/50 p-5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#438D93]">
              Property Information
            </h3>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-[#666666]">Name</dt>
                <dd className="text-right font-semibold text-[#111111]">
                  {property?.propertyName || analysis.propertyId?.propertyName}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#666666]">Location</dt>
                <dd className="text-right text-[#111111]">
                  {property ? `${property.district}, ${property.state}` : "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#666666]">Survey / Plot</dt>
                <dd className="font-mono-id text-right font-medium text-[#111111]">
                  {[property?.surveyNumber, property?.plotNumber]
                    .filter(Boolean)
                    .join(" / ") || "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#666666]">Supplied Owner</dt>
                <dd className="text-right text-[#111111]">
                  {property?.currentOwnerName || "—"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-[#F0EAE2] bg-[#FAF7F2]/50 p-5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#438D93]">
              Account & Scope
            </h3>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-[#666666]">Requested By</dt>
                <dd className="text-right font-semibold text-[#111111]">
                  {user?.name}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#666666]">Email</dt>
                <dd className="text-right text-[#111111]">{user?.email}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#666666]">Documents Checked</dt>
                <dd className="text-right font-semibold text-[#111111] tabular-nums">
                  {analysis.totalDocuments}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#666666]">Items Flagged</dt>
                <dd className="text-right font-semibold text-[#111111] tabular-nums">
                  {analysis.totalFindings}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Checked Documents */}
        {Array.isArray(analysis.documentIds) && analysis.documentIds.length > 0 && (
          <div className="mt-7">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
              Documents Included
            </h3>
            <ul className="mt-3 divide-y divide-[#F0EAE2] rounded-2xl border border-[#E6DFD5] bg-white px-4 text-xs">
              {analysis.documentIds.map((doc, idx) => (
                <li
                  key={doc._id || idx}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <span className="inline-flex min-w-0 items-center gap-2 font-semibold text-[#111111]">
                    <FileText size={14} className="shrink-0 text-[#438D93]" />
                    <span className="truncate">
                      {idx + 1}. {doc.documentName}
                    </span>
                  </span>
                  <span className="rounded-full bg-[#FAF7F2] px-2.5 py-0.5 text-[11px] text-[#555555]">
                    {formatDocumentType(doc.documentType)} • OCR {doc.ocrStatus}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Simple Summary */}
        <div className="mt-7 space-y-2.5">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
            Summary
          </h3>
          <div className="space-y-2 rounded-2xl border border-[#F0EAE2] bg-[#FAF7F2]/40 p-5 text-sm leading-relaxed text-[#333333]">
            <p>{analysis.comparisonSummary}</p>
            {analysis.aiSummary && (
              <p className="text-[#555555]">{analysis.aiSummary}</p>
            )}
          </div>
        </div>

        {/* Findings List */}
        <div className="mt-7 space-y-3">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
            Items to Review ({findings.length})
          </h3>
          {findings.length === 0 ? (
            <div className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 text-xs font-medium text-[#15803D]">
              No discrepancies or missing-document flags detected.
            </div>
          ) : (
            <div className="space-y-3">
              {findings.map((f, idx) => (
                <div
                  key={f._id || idx}
                  className="rounded-2xl border border-[#E6DFD5] bg-white p-5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#111111]">
                      {idx + 1}. {f.title}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${getRiskBadgeClasses(
                        f.severity
                      )}`}
                    >
                      {f.severity} (+{f.scoreContribution ?? 0} pts)
                    </span>
                  </div>
                  <p className="mt-2 leading-relaxed text-[#444444]">
                    {f.description}
                  </p>
                  {f.recommendation && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#BFE0E3] bg-[#EAF4F4] px-3.5 py-2.5 text-[#1F4B4F]">
                      <Lightbulb
                        size={14}
                        className="mt-0.5 shrink-0 text-[#438D93]"
                      />
                      <span>
                        <strong>Next step:</strong> {f.recommendation}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Legal Disclaimer */}
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-[11px] leading-relaxed text-[#7F1D1D]">
          <Scale size={15} className="mt-0.5 shrink-0 text-[#991B1B]" />
          <div>
            <strong className="block text-[#991B1B]">Important Notice</strong>
            {reportMeta?.disclaimer || LEGAL_DISCLAIMER}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Report;
