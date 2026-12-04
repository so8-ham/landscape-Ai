import { getRiskBadgeClasses } from "../../utils/formatDate.js";

const BAR_COLORS = {
  LOW: "bg-[#15803D]",
  MODERATE: "bg-[#D97706]",
  HIGH: "bg-[#DC2626]",
  CRITICAL: "bg-[#991B1B]",
};

const RiskScore = ({ analysis }) => {
  const score = analysis?.riskScore ?? 0;
  const level = analysis?.riskLevel || "LOW";
  const barColor = BAR_COLORS[level] || "bg-[#0F766E]";

  return (
    <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Prototype Risk Indicator Score
          </span>
          <div className="mt-1.5 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-[#0F172A] tabular-nums">
              {score}
              <span className="text-base font-normal text-[#64748B]">
                {" "}
                / 100
              </span>
            </span>
            <span
              className={`rounded border px-2.5 py-0.5 text-xs font-semibold ${getRiskBadgeClasses(
                level
              )}`}
            >
              {level} RISK
            </span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 text-center">
          {[
            { label: "Critical", count: analysis?.criticalRiskCount || 0, cls: "text-[#991B1B]" },
            { label: "High", count: analysis?.highRiskCount || 0, cls: "text-[#DC2626]" },
            { label: "Medium", count: analysis?.mediumRiskCount || 0, cls: "text-[#B45309]" },
            { label: "Low", count: analysis?.lowRiskCount || 0, cls: "text-[#15803D]" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2"
            >
              <span className={`block text-base font-bold tabular-nums ${item.cls}`}>
                {item.count}
              </span>
              <span className="text-[11px] text-[#64748B]">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Linear Progress Gauge */}
      <div className="mt-4">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
          <div
            className={`h-full transition-all duration-300 ${barColor}`}
            style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
          />
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] text-[#64748B] tabular-nums">
          <span>0–20 Low</span>
          <span>21–40 Moderate</span>
          <span>41–70 High</span>
          <span>71–100 Critical</span>
        </div>
      </div>
    </div>
  );
};

export default RiskScore;
