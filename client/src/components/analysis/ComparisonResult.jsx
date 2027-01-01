import { FileSearch, MessageSquareText, Scale } from "lucide-react";
import { LEGAL_DISCLAIMER } from "../../utils/formatDate.js";

const ComparisonResult = ({ analysis }) => {
  return (
    <div className="space-y-5">
      {/* Two Simple Summary Cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4F4] text-[#438D93]">
              <FileSearch size={17} strokeWidth={1.8} />
            </span>
            <h3 className="text-sm font-bold text-[#111111]">What We Checked</h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#444444]">
            {analysis?.comparisonSummary ||
              "We compared the details extracted from your uploaded documents."}
          </p>
        </div>

        <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4F4] text-[#438D93]">
              <MessageSquareText size={17} strokeWidth={1.8} />
            </span>
            <h3 className="text-sm font-bold text-[#111111]">Simple Summary</h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#444444]">
            {analysis?.aiSummary ||
              "Review the flagged items below for a clear breakdown."}
          </p>
        </div>
      </div>

      {/* Numbered Action Checklist */}
      {Array.isArray(analysis?.recommendations) &&
        analysis.recommendations.length > 0 && (
          <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6 sm:p-7">
            <h3 className="text-base font-bold text-[#111111]">
              What You Should Do Next
            </h3>
            <p className="mt-0.5 text-xs text-[#666666]">
              Simple steps to verify before moving forward.
            </p>
            <ol className="mt-4 space-y-3">
              {analysis.recommendations.map((rec, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-2xl border border-[#F0EAE2] bg-[#FAF7F2]/70 px-4 py-3 text-sm text-[#222222]"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#111111] text-[11px] font-bold text-white tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="pt-0.5 leading-snug">{rec}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

      {/* Subtle Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#E6DFD5] bg-white px-5 py-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F4] text-[#438D93]">
          <Scale size={15} strokeWidth={1.8} />
        </span>
        <p className="pt-0.5 text-xs leading-relaxed text-[#555555]">
          {LEGAL_DISCLAIMER}
        </p>
      </div>
    </div>
  );
};

export default ComparisonResult;
