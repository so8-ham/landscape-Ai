const StatsCard = ({ label, value, hint, icon: Icon }) => {
  return (
    <div className="rounded-lg border border-[#E5E7EB] bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#64748B]">{label}</span>
        {Icon && (
          <Icon size={16} strokeWidth={1.5} className="text-[#64748B]" />
        )}
      </div>
      <p className="mt-2 text-2xl font-bold text-[#0F172A] tabular-nums">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-[#64748B]">{hint}</p>}
    </div>
  );
};

export default StatsCard;
