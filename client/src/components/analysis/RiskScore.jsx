import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import { getRiskBadgeClasses } from "../../utils/formatDate.js";

const VERDICT_CONFIG = {
  LOW: {
    title: "Looks Good — Low Risk",
    summary:
      "We didn't spot major red flags. Still confirm original papers before signing.",
    bar: "bg-[#15803D]",
    iconBg: "bg-[#F0FDF4] text-[#15803D]",
    Icon: CheckCircle2,
  },
  MODERATE: {
    title: "Needs a Closer Look",
    summary:
      "A few details are missing or need checking before you pay any advance.",
    bar: "bg-[#D97706]",
    iconBg: "bg-[#FFFBEB] text-[#B45309]",
    Icon: Info,
  },
  HIGH: {
    title: "Caution — Important Issues Found",
    summary:
      "We found mismatches or missing records. Have a property lawyer review these first.",
    bar: "bg-[#DC2626]",
    iconBg: "bg-[#FEF2F2] text-[#DC2626]",
    Icon: AlertTriangle,
  },
  CRITICAL: {
    title: "Stop & Verify Before Proceeding",
    summary:
      "Serious issues were flagged. Do not sign or release funds until everything is checked.",
    bar: "bg-[#991B1B]",
    iconBg: "bg-[#FEF2F2] text-[#991B1B]",
    Icon: ShieldAlert,
  },
};

const RiskScore = ({ analysis }) => {
  const score = Math.min(100, Math.max(0, analysis?.riskScore ?? 0));
  const level = analysis?.riskLevel || "LOW";
  const verdict = VERDICT_CONFIG[level] || VERDICT_CONFIG.LOW;
  const VerdictIcon = verdict.Icon;

  return (
    <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6 shadow-xs sm:p-8">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        {/* Left Plain-Language Verdict */}
        <div className="flex items-start gap-4">
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${verdict.iconBg}`}
          >
            <VerdictIcon size={24} strokeWidth={1.9} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-3xl font-bold tracking-tight text-[#111111] tabular-nums">
                {score}
                <span className="text-base font-normal text-[#777777]">
                  {" "}
                  / 100
                </span>
              </span>
              <span
                className={`rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide ${getRiskBadgeClasses(
                  level
                )}`}
              >
                {level} Risk
              </span>
            </div>
            <h3 className="mt-1.5 text-lg font-bold text-[#111111]">
              {verdict.title}
            </h3>
            <p className="mt-1 max-w-xl text-sm text-[#555555]">
              {verdict.summary}
            </p>
          </div>
        </div>

        {/* Right Easy Count Pills */}
        <div className="grid grid-cols-4 gap-2.5 text-center">
          {[
            {
              label: "Critical",
              count: analysis?.criticalRiskCount || 0,
              cls: "text-[#991B1B]",
            },
            {
              label: "High",
              count: analysis?.highRiskCount || 0,
              cls: "text-[#DC2626]",
            },
            {
              label: "Medium",
              count: analysis?.mediumRiskCount || 0,
              cls: "text-[#B45309]",
            },
            {
              label: "Low",
              count: analysis?.lowRiskCount || 0,
              cls: "text-[#15803D]",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#E6DFD5] bg-[#FAF7F2] px-3.5 py-2.5"
            >
              <span
                className={`block text-xl font-bold tabular-nums ${item.cls}`}
              >
                {item.count}
              </span>
              <span className="text-[11px] font-medium text-[#666666]">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Simple Visual Bar */}
      <div className="mt-6">
        <div className="h-3 w-full overflow-hidden rounded-full bg-[#F0EAE2]">
          <div
            className={`h-full rounded-full transition-all duration-300 ${verdict.bar}`}
            style={{ width: `${Math.max(4, score)}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-[11px] font-medium text-[#777777]">
          <span>0–20 Safe</span>
          <span>21–40 Check</span>
          <span>41–70 Caution</span>
          <span>71–100 Stop</span>
        </div>
      </div>
    </div>
  );
};

export default RiskScore;
