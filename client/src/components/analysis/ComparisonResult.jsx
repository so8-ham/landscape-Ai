import { CheckSquare, Scale } from "lucide-react";
import { LEGAL_DISCLAIMER } from "../../utils/formatDate.js";

const ComparisonResult = ({ analysis }) => {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            Cross-Document Comparison Summary
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#475569]">
            {analysis?.comparisonSummary ||
              "Comparison summary is unavailable."}
          </p>
        </div>

        <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            AI Plain-Language Explanation
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#475569]">
            {analysis?.aiSummary || "AI explanation is unavailable."}
          </p>
        </div>
      </div>

      {Array.isArray(analysis?.recommendations) &&
        analysis.recommendations.length > 0 && (
          <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Suggested Next Steps
            </h3>
            <ul className="mt-3 space-y-2">
              {analysis.recommendations.map((rec, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs text-[#334155]"
                >
                  <CheckSquare
                    size={14}
                    strokeWidth={1.6}
                    className="mt-0.5 shrink-0 text-[#0F766E]"
                  />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

      <div className="rounded-md border border-[#E5E7EB] bg-white px-4 py-3">
        <div className="flex items-start gap-2.5">
          <Scale
            size={15}
            strokeWidth={1.6}
            className="mt-0.5 shrink-0 text-[#0F766E]"
          />
          <p className="text-xs leading-relaxed text-[#475569]">
            {LEGAL_DISCLAIMER}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ComparisonResult;
