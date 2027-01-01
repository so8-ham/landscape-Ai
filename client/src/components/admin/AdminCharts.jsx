export const TrendBarChart = ({
  title,
  subtitle,
  data = [],
  color = "#438D93",
}) => {
  const slice = data.slice(-14);
  const maxVal = Math.max(1, ...slice.map((d) => d.count || 0));
  const totalCount = slice.reduce((sum, d) => sum + (d.count || 0), 0);

  return (
    <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#111111]">{title}</h3>
          {subtitle && (
            <span className="mt-0.5 block text-[11px] text-[#777777]">
              {subtitle}
            </span>
          )}
        </div>
        <span className="rounded-full bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-semibold text-[#444444] tabular-nums">
          {totalCount} total
        </span>
      </div>

      {slice.length === 0 ? (
        <div className="mt-5 flex h-40 items-center justify-center rounded-2xl border border-dashed border-[#D8D0C5] bg-[#FAF7F2] text-xs text-[#666666]">
          No activity recorded in the last 30 days
        </div>
      ) : (
        <div className="mt-5">
          <div className="flex h-40 items-end gap-2 rounded-2xl bg-[#FAF7F2]/70 px-3 pb-3 pt-6">
            {slice.map((item) => {
              const heightPct = Math.max(
                10,
                Math.round((item.count / maxVal) * 100)
              );
              return (
                <div
                  key={item.date}
                  className="group relative flex flex-1 flex-col items-center justify-end"
                  style={{ height: "100%" }}
                >
                  <span className="mb-1.5 text-[10px] font-semibold text-[#555555] tabular-nums">
                    {item.count}
                  </span>
                  <div
                    className="w-full max-w-[26px] rounded-full transition-opacity group-hover:opacity-80"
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
          <div className="mt-2.5 flex justify-between px-1 text-[10px] font-medium text-[#777777] tabular-nums">
            <span>{slice[0]?.date}</span>
            <span>{slice[slice.length - 1]?.date}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export const DistributionListChart = ({ title, subtitle, items = [] }) => {
  const total = items.reduce((acc, item) => acc + (item.count || 0), 0);

  return (
    <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#111111]">{title}</h3>
          {subtitle && (
            <span className="mt-0.5 block text-[11px] text-[#777777]">
              {subtitle}
            </span>
          )}
        </div>
        <span className="rounded-full bg-[#FAF7F2] px-3 py-1 text-[11px] font-semibold text-[#444444] tabular-nums">
          Total: {total}
        </span>
      </div>

      {total === 0 ? (
        <div className="mt-5 flex h-36 items-center justify-center rounded-2xl border border-dashed border-[#D8D0C5] bg-[#FAF7F2] text-xs text-[#666666]">
          No records yet
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {items.map((item) => {
            const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
            const barColor = item.color || "#438D93";
            return (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-2 font-semibold text-[#222222]">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: barColor }}
                    />
                    {item.label}
                  </span>
                  <span className="font-mono-id text-[#555555] tabular-nums">
                    {item.count}{" "}
                    <span className="text-[#888888]">({pct}%)</span>
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F0EAE2]">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: barColor,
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
