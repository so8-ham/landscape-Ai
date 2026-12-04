import { useState } from "react";
import { ChevronDown, ChevronUp, FileText } from "lucide-react";
import { getRiskBadgeClasses } from "../../utils/formatDate.js";

const RiskFinding = ({ finding, index }) => {
  const [expanded, setExpanded] = useState(index < 2);

  return (
    <div className="rounded-lg border border-[#E5E7EB] bg-white">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-start justify-between gap-4 p-4 text-left hover:bg-[#F8FAFC] sm:px-5"
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${getRiskBadgeClasses(
                finding.severity
              )}`}
            >
              {finding.severity}
            </span>
            <span className="text-xs font-medium text-[#64748B]">
              {finding.category}
            </span>
            <span className="font-mono-id text-[11px] text-[#64748B]">
              • {finding.findingType}
            </span>
          </div>
          <h4 className="text-sm font-semibold text-[#0F172A]">
            {finding.title}
          </h4>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="font-mono-id rounded bg-[#F1F5F9] px-2 py-0.5 text-xs font-medium text-[#334155] tabular-nums">
            +{finding.scoreContribution ?? 0} pts
          </span>
          {expanded ? (
            <ChevronUp size={16} strokeWidth={1.6} className="text-[#64748B]" />
          ) : (
            <ChevronDown size={16} strokeWidth={1.6} className="text-[#64748B]" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-[#E5E7EB] px-4 py-4 text-xs sm:px-5">
          <p className="leading-relaxed text-[#334155]">
            {finding.description}
          </p>

          {(finding.expectedValue || finding.detectedValue) && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-3">
                <span className="block text-[11px] font-medium text-[#64748B]">
                  Expected / Reference Value
                </span>
                <span className="mt-1 block font-mono-id font-medium text-[#0F172A]">
                  {finding.expectedValue || "—"}
                </span>
              </div>
              <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] p-3">
                <span className="block text-[11px] font-medium text-[#991B1B]">
                  Detected / Conflicting Value
                </span>
                <span className="mt-1 block font-mono-id font-medium text-[#991B1B]">
                  {finding.detectedValue || "—"}
                </span>
              </div>
            </div>
          )}

          {Array.isArray(finding.evidence) && finding.evidence.length > 0 && (
            <div className="space-y-2">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Supporting Evidence
              </span>
              <div className="space-y-2">
                {finding.evidence.map((ev, i) => (
                  <div
                    key={i}
                    className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-3"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#475569]">
                      <FileText size={13} strokeWidth={1.6} />
                      <span className="font-medium text-[#0F172A]">
                        {ev.documentId?.documentName || "Uploaded Document"}
                      </span>
                      <span className="tabular-nums">
                        • Page {ev.pageNumber || 1}
                      </span>
                      {ev.fieldName && (
                        <span className="font-mono-id">• {ev.fieldName}</span>
                      )}
                    </div>
                    {ev.textSnippet && (
                      <p className="mt-1.5 font-mono-id text-[11px] text-[#334155]">
                        "{ev.textSnippet}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {finding.recommendation && (
            <div className="rounded-md border border-[#CCFBF1] bg-[#F0FDFA] p-3">
              <span className="block text-[11px] font-semibold text-[#0F766E]">
                Recommended Verification Step
              </span>
              <p className="mt-0.5 text-xs text-[#115E59]">
                {finding.recommendation}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RiskFinding;
