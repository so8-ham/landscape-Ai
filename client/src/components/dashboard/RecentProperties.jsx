import { Link } from "react-router-dom";
import { ArrowRight, Building2 } from "lucide-react";
import {
  formatDate,
  getRiskBadgeClasses,
  getStatusBadgeClasses,
} from "../../utils/formatDate.js";

const RecentProperties = ({ properties = [] }) => {
  if (properties.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-[#D1D5DB] bg-white px-6 py-10 text-center">
        <Building2
          size={24}
          strokeWidth={1.5}
          className="mx-auto text-[#94A3B8]"
        />
        <h3 className="mt-3 text-sm font-semibold text-[#0F172A]">
          No properties added yet
        </h3>
        <p className="mx-auto mt-1 max-w-sm text-xs text-[#64748B]">
          Create your first property dossier to upload deeds, run OCR, and check
          for cross-document discrepancies.
        </p>
        <Link
          to="/properties/new"
          className="mt-4 inline-flex min-h-[40px] items-center rounded-md bg-[#0F766E] px-4 py-2 text-xs font-medium text-white hover:bg-[#115E59]"
        >
          Add First Property
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[#E5E7EB] text-left text-sm">
          <thead className="bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
            <tr>
              <th className="px-4 py-3 sm:px-5">Property</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Identifier</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Latest Risk</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3 text-right sm:px-5">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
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
                <tr key={prop._id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3.5 sm:px-5">
                    <Link
                      to={`/properties/${prop._id}`}
                      className="font-medium text-[#0F172A] hover:text-[#0F766E]"
                    >
                      {prop.propertyName}
                    </Link>
                    <p className="text-xs text-[#64748B]">
                      {prop.propertyType}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#475569]">
                    {prop.district}, {prop.state}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span className="font-mono-id text-xs text-[#334155]">
                      {identifier}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span
                      className={`inline-block rounded border px-2 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
                        prop.status
                      )}`}
                    >
                      {prop.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    {latest && latest.riskScore !== null && latest.riskScore !== undefined ? (
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${getRiskBadgeClasses(
                          latest.riskLevel
                        )}`}
                      >
                        {latest.riskScore}/100 {latest.riskLevel}
                      </span>
                    ) : (
                      <span className="text-xs text-[#94A3B8]">Not run</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#64748B] tabular-nums">
                    {formatDate(prop.updatedAt)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right sm:px-5">
                    <Link
                      to={`/properties/${prop._id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:underline"
                    >
                      <span>Open</span>
                      <ArrowRight size={13} strokeWidth={1.75} />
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
