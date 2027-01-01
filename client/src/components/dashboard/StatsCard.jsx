const StatsCard = ({ label, value, hint, icon: Icon, accent = false }) => {
  return (
    <div className="rounded-3xl border border-[#E6DFD5] bg-white p-5 transition-colors hover:border-[#D8D0C5] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-xs font-semibold text-[#666666]">{label}</span>
          <p className="mt-2.5 text-3xl font-bold tracking-tight text-[#111111] tabular-nums">
            {value}
          </p>
        </div>
        {Icon && (
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
              accent
                ? "bg-[#111111] text-white"
                : "bg-[#EAF4F4] text-[#438D93]"
            }`}
          >
            <Icon size={19} strokeWidth={1.8} />
          </span>
        )}
      </div>
      {hint && <p className="mt-3 text-xs text-[#777777]">{hint}</p>}
    </div>
  );
};

export default StatsCard;
