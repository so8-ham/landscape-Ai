export const TrendBarChart = ({ title, subtitle, data = [], color = "#0F766E" }) => {
  const maxVal = Math.max(1, ...data.map((d) => d.count || 0));

  return (
    <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#0F172A]">{title}</h3>
        {subtitle && (
          <span className="text-[11px] text-[#64748B]">{subtitle}</span>
        )}
      </div>

      {data.length === 0 ? (
        <div className="mt-4 flex h-36 items-center justify-center rounded-md border border-dashed border-[#E2E8F0] bg-[#F8FAFC] text-xs text-[#64748B]">
          No activity recorded in the last 30 days
        </div>
      ) : (
        <div className="mt-4">
          <div className="flex h-36 items-end gap-1.5 border-b border-[#E5E7EB] pb-2">
            {data.slice(-14).map((item) => {
              const heightPct = Math.max(8, Math.round((item.count / maxVal) * 100));
              return (
                <div
                  key={item.date}
                  className="group relative flex flex-1 flex-col items-center justify-end"
                  style={{ height: "100%" }}
                >
                  <span className="mb-1 text-[10px] font-medium text-[#64748B] tabular-nums">
                    {item.count}
                  </span>
                  <div
                    className="w-full max-w-[26px] rounded-t transition-opacity group-hover:opacity-85"
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: color,
                    }}
                    title={`${item.date}: ${item.count}`}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] text-[#64748B] tabular-nums">
            <span>{data.slice(-14)[0]?.date}</span>
            <span>{data.slice(-14)[data.slice(-14).length - 1]?.date}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export const DistributionListChart = ({ title, items = [] }) => {
  const total = items.reduce((acc, item) => acc + (item.count || 0), 0);

  return (
    <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#0F172A]">{title}</h3>
        <span className="text-xs text-[#64748B] tabular-nums">
          Total: {total}
        </span>
      </div>

      {total === 0 ? (
        <div className="mt-4 flex h-36 items-center justify-center rounded-md border border-dashed border-[#E2E8F0] bg-[#F8FAFC] text-xs text-[#64748B]">
          No records yet
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {items.map((item) => {
            const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#334155]">
                    {item.label}
                  </span>
                  <span className="font-mono-id text-[#475569] tabular-nums">
                    {item.count} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: item.color || "#0F766E",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
