import { Loader2 } from "lucide-react";

export const InlineSpinner = ({ size = 16, className = "" }) => (
  <Loader2
    size={size}
    strokeWidth={1.75}
    className={`animate-spin text-current ${className}`}
  />
);

export const PageLoader = ({ label = "Loading workspace..." }) => (
  <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 text-[#475569]">
    <Loader2 size={24} strokeWidth={1.5} className="animate-spin text-[#0F766E]" />
    <p className="text-sm font-medium">{label}</p>
  </div>
);

export const TableSkeleton = ({ rows = 4 }) => (
  <div className="divide-y divide-[#E5E7EB] rounded-lg border border-[#E5E7EB] bg-white">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center justify-between gap-4 px-5 py-4">
        <div className="space-y-2">
          <div className="h-4 w-48 animate-pulse rounded bg-[#E2E8F0]" />
          <div className="h-3 w-32 animate-pulse rounded bg-[#F1F5F9]" />
        </div>
        <div className="h-6 w-20 animate-pulse rounded bg-[#F1F5F9]" />
      </div>
    ))}
  </div>
);

export default PageLoader;
