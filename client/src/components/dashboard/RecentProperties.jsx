import { Link } from "react-router-dom";
import { ArrowRight, Building2, MapPin } from "lucide-react";
import {
  formatDate,
  getRiskBadgeClasses,
  getStatusBadgeClasses,
} from "../../utils/formatDate.js";

const RecentProperties = ({ properties = [] }) => {
  if (properties.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-[#D8D0C5] bg-white px-6 py-12 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4F4] text-[#438D93]">
          <Building2 size={22} strokeWidth={1.7} />
        </span>
        <h3 className="mt-4 text-base font-bold text-[#111111]">
          No properties added yet
        </h3>
        <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-[#666666]">
          Create your first property dossier to upload deeds, run OCR, and check
          for cross-document discrepancies.
        </p>
        <Link
          to="/properties/new"
          className="mt-5 inline-flex h-11 items-center rounded-full bg-[#111111] px-6 text-xs font-medium text-white transition-colors hover:bg-[#2A2A2A]"
        >
          Add First Property
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-[#E6DFD5] bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[#F0EAE2] text-left text-sm">
          <thead className="bg-[#FAF7F2] text-[11px] font-semibold uppercase tracking-wider text-[#666666]">
            <tr>
              <th className="px-5 py-3.5 sm:px-6">Property</th>
              <th className="px-4 py-3.5">Location</th>
              <th className="px-4 py-3.5">Identifier</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Latest Risk</th>
              <th className="px-4 py-3.5">Updated</th>
              <th className="px-5 py-3.5 text-right sm:px-6">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EAE2]">
            {properties.map((prop) => {
              const identifier =
                prop.surveyNumber ||
                prop.plotNumber ||
                prop.khataNumber ||
                prop.khasraNumber ||
                prop.khatianNumber ||
                "—";
              const latest = prop.latestAnalysisId;

              return (
                <tr
                  key={prop._id}
                  className="transition-colors hover:bg-[#FAF7F2]/60"
                >
                  <td className="px-5 py-4 sm:px-6">
                    <Link
                      to={`/properties/${prop._id}`}
                      className="text-sm font-semibold text-[#111111] hover:text-[#438D93]"
                    >
                      {prop.propertyName}
                    </Link>
                    <p className="mt-0.5 text-xs text-[#666666]">
                      {prop.propertyType}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-xs text-[#555555]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={13} className="text-[#438D93]" />
                      {prop.district}, {prop.state}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4">
                    <span className="font-mono-id rounded-full bg-[#FAF7F2] px-2.5 py-1 text-xs font-medium text-[#333333]">
                      {identifier}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4">
                    <span
                      className={`inline-block rounded-full border px-3 py-0.5 text-[11px] font-semibold ${getStatusBadgeClasses(
                        prop.status
                      )}`}
                    >
                      {prop.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4">
                    {latest &&
                    latest.riskScore !== null &&
                    latest.riskScore !== undefined ? (
                      <span
                        className={`inline-block rounded-full border px-3 py-0.5 text-[11px] font-semibold tabular-nums ${getRiskBadgeClasses(
                          latest.riskLevel
                        )}`}
                      >
                        {latest.riskScore}/100 {latest.riskLevel}
                      </span>
                    ) : (
                      <span className="text-xs text-[#888888]">Not run</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-xs text-[#666666] tabular-nums">
                    {formatDate(prop.updatedAt)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right sm:px-6">
                    <Link
                      to={`/properties/${prop._id}`}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E6DFD5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#111111] hover:text-white"
                    >
                      <span>Open</span>
                      <ArrowRight size={13} strokeWidth={1.8} />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentProperties;
