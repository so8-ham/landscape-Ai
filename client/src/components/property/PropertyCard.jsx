import { Link } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import {
  formatDate,
  getRiskBadgeClasses,
  getStatusBadgeClasses,
} from "../../utils/formatDate.js";

const PropertyCard = ({ property }) => {
  const latest = property.latestAnalysisId;
  const identifiers = [
    property.surveyNumber ? `Sy: ${property.surveyNumber}` : null,
    property.plotNumber ? `Plot: ${property.plotNumber}` : null,
    property.khataNumber ? `Khata: ${property.khataNumber}` : null,
    property.khasraNumber ? `Khasra: ${property.khasraNumber}` : null,
    property.khatianNumber ? `Khatian: ${property.khatianNumber}` : null,
  ].filter(Boolean);

  return (
    <div className="flex flex-col justify-between rounded-lg border border-[#E5E7EB] bg-white p-5 transition-colors hover:border-[#CBD5E1]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
              {property.propertyType}
            </span>
            <h3 className="mt-0.5 text-base font-semibold text-[#0F172A]">
              <Link
                to={`/properties/${property._id}`}
                className="hover:text-[#0F766E]"
              >
                {property.propertyName}
              </Link>
            </h3>
          </div>
          <span
            className={`shrink-0 rounded border px-2 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
              property.status
            )}`}
          >
            {property.status}
          </span>
        </div>

        <div className="mt-2.5 flex items-start gap-1.5 text-xs text-[#475569]">
          <MapPin size={14} strokeWidth={1.5} className="mt-0.5 shrink-0 text-[#64748B]" />
          <span>
            {[property.city, property.district, property.state]
              .filter(Boolean)
              .join(", ")}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#F1F5F9] pt-3 text-xs">
          <div>
            <span className="block text-[11px] text-[#64748B]">Area</span>
            <span className="font-medium text-[#0F172A] tabular-nums">
              {property.area
                ? `${property.area} ${property.areaUnit || ""}`.trim()
                : "Not specified"}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-[#64748B]">
              Supplied Owner
            </span>
            <span className="block truncate font-medium text-[#0F172A]">
              {property.currentOwnerName || "Not specified"}
            </span>
          </div>
        </div>

        {identifiers.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {identifiers.slice(0, 3).map((idText) => (
              <span
                key={idText}
                className="font-mono-id rounded border border-[#E5E7EB] bg-[#F8FAFC] px-2 py-0.5 text-[11px] text-[#334155]"
              >
                {idText}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-3">
        {latest && latest.riskScore !== null && latest.riskScore !== undefined ? (
          <span
            className={`rounded border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${getRiskBadgeClasses(
              latest.riskLevel
            )}`}
          >
            Risk {latest.riskScore}/100 ({latest.riskLevel})
          </span>
        ) : (
          <span className="text-[11px] text-[#64748B] tabular-nums">
            Added {formatDate(property.createdAt)}
          </span>
        )}

        <Link
          to={`/properties/${property._id}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:underline"
        >
          <span>Open Dossier</span>
          <ArrowRight size={13} strokeWidth={1.75} />
        </Link>
      </div>
    </div>
  );
};

export default PropertyCard;
