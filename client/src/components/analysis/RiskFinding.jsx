import { useState } from "react";
import { ChevronDown, ChevronUp, FileText, Lightbulb } from "lucide-react";
import { getRiskBadgeClasses } from "../../utils/formatDate.js";

const RiskFinding = ({ finding, index }) => {
  const [expanded, setExpanded] = useState(index < 2);

  return (
    <div className="overflow-hidden rounded-3xl border border-[#E6DFD5] bg-white transition-colors hover:border-[#D8D0C5]">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-start justify-between gap-4 p-5 text-left sm:px-6"
      >
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${getRiskBadgeClasses(
                finding.severity
              )}`}
            >
              {finding.severity}
            </span>
            <span className="text-xs font-medium text-[#666666]">
              {finding.category}
            </span>
          </div>
          <h4 className="text-sm font-bold text-[#111111] sm:text-base">
            {finding.title}
          </h4>
        </div>

        <div className="flex shrink-0 items-center gap-3 pt-1">
          <span className="font-mono-id rounded-full bg-[#FAF7F2] px-2.5 py-1 text-xs font-semibold text-[#333333] tabular-nums">
            +{finding.scoreContribution ?? 0} pts
          </span>
          {expanded ? (
            <ChevronUp size={17} strokeWidth={1.8} className="text-[#666666]" />
          ) : (
            <ChevronDown size={17} strokeWidth={1.8} className="text-[#666666]" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-[#F0EAE2] bg-[#FAF7F2]/35 px-5 py-5 text-sm sm:px-6">
          <p className="leading-relaxed text-[#333333]">
            {finding.description}
          </p>

          {(finding.expectedValue || finding.detectedValue) && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#E6DFD5] bg-white p-4">
                <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#666666]">
                  Expected
                </span>
                <span className="mt-1 block font-mono-id text-sm font-semibold text-[#111111]">
                  {finding.expectedValue || "—"}
                </span>
              </div>
              <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4">
                <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#991B1B]">
                  Found in Document
                </span>
                <span className="mt-1 block font-mono-id text-sm font-semibold text-[#991B1B]">
                  {finding.detectedValue || "—"}
                </span>
              </div>
            </div>
          )}

          {Array.isArray(finding.evidence) && finding.evidence.length > 0 && (
            <div className="space-y-2">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                Where We Found This
              </span>
              <div className="space-y-2">
                {finding.evidence.map((ev, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-[#E6DFD5] bg-white p-3.5"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#555555]">
                      <FileText size={13} className="text-[#438D93]" />
                      <span className="font-semibold text-[#111111]">
                        {ev.documentId?.documentName || "Uploaded Document"}
                      </span>
                      <span className="rounded-full bg-[#FAF7F2] px-2 py-0.5 text-[11px] tabular-nums">
                        Page {ev.pageNumber || 1}
                      </span>
                    </div>
                    {ev.textSnippet && (
                      <p className="mt-2 font-mono-id text-xs text-[#444444]">
                        &ldquo;{ev.textSnippet}&rdquo;
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {finding.recommendation && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-[#BFE0E3] bg-[#EAF4F4] p-4">
              <Lightbulb
                size={16}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-[#438D93]"
              />
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wide text-[#2E6B70]">
                  What to do
                </span>
                <p className="mt-0.5 text-xs leading-relaxed text-[#1F4B4F]">
                  {finding.recommendation}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RiskFinding;
