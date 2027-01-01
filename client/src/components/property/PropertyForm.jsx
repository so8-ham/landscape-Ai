import { useState } from "react";
import { Building2, MapPin, Ruler } from "lucide-react";
import {
  AREA_UNITS,
  INDIAN_STATES,
  OWNERSHIP_TYPES,
  PROPERTY_TYPES,
} from "../../utils/formatDate.js";
import { InlineSpinner } from "../common/Loader.jsx";

const SectionHeader = ({ step, title, subtitle, icon: Icon }) => (
  <div className="flex items-start gap-3.5 border-b border-[#F0EAE2] pb-5">
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EAF4F4] text-[#438D93]">
      <Icon size={18} strokeWidth={1.8} />
    </span>
    <div>
      <div className="flex items-center gap-2">
        <span className="font-mono-id rounded-full bg-[#FAF7F2] px-2.5 py-0.5 text-[10px] font-bold text-[#438D93]">
          STEP {step}
        </span>
        <h2 className="text-base font-bold text-[#111111]">{title}</h2>
      </div>
      {subtitle && (
        <p className="mt-1 text-xs text-[#666666]">{subtitle}</p>
      )}
    </div>
  </div>
);

const PropertyForm = ({
  initialValues = {},
  onSubmit,
  submitLabel = "Save Property",
  loading = false,
  error = "",
  fieldErrors = {},
  onCancel,
}) => {
  const [form, setForm] = useState({
    propertyName: initialValues.propertyName || "",
    propertyType: initialValues.propertyType || "Residential",
    ownershipType: initialValues.ownershipType || "",
    state: initialValues.state || "",
    district: initialValues.district || "",
    city: initialValues.city || "",
    locality: initialValues.locality || "",
    fullAddress: initialValues.fullAddress || "",
    pincode: initialValues.pincode || "",
    surveyNumber: initialValues.surveyNumber || "",
    plotNumber: initialValues.plotNumber || "",
    khataNumber: initialValues.khataNumber || "",
    khasraNumber: initialValues.khasraNumber || "",
    khatianNumber: initialValues.khatianNumber || "",
    area: initialValues.area ?? "",
    areaUnit: initialValues.areaUnit || "Square Feet",
    currentOwnerName: initialValues.currentOwnerName || "",
    description: initialValues.description || "",
  });

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      ownershipType: form.ownershipType || null,
      pincode: form.pincode || null,
      surveyNumber: form.surveyNumber || null,
      plotNumber: form.plotNumber || null,
      khataNumber: form.khataNumber || null,
      khasraNumber: form.khasraNumber || null,
      khatianNumber: form.khatianNumber || null,
      area: form.area !== "" ? Number(form.area) : null,
      areaUnit: form.area !== "" ? form.areaUnit : null,
    };
    onSubmit(payload);
  };

  const labelClass = "mb-1.5 block text-xs font-semibold text-[#333333]";
  const inputClass =
    "min-h-[46px] w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/60 px-4 py-2.5 text-sm text-[#111111] placeholder:text-[#9A9287] transition-colors focus:border-[#438D93] focus:bg-white focus:outline-none";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-5 py-3.5 text-xs font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      {/* Section 1: Basic Details */}
      <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6 shadow-xs sm:p-8">
        <SectionHeader
          step="01"
          icon={Building2}
          title="Property Classification"
          subtitle="Give this dossier a clear reference name and ownership category."
        />

        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          <div className="sm:col-span-3">
            <label className={labelClass}>
              Property Name <span className="text-[#438D93]">*</span>
            </label>
            <input
              type="text"
              required
              value={form.propertyName}
              onChange={(e) => updateField("propertyName", e.target.value)}
              placeholder="e.g., Salt Lake Sector V Commercial Plot"
              className={inputClass}
            />
            {fieldErrors.propertyName && (
              <p className="mt-1.5 text-xs text-[#DC2626]">
                {fieldErrors.propertyName}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              Property Type <span className="text-[#438D93]">*</span>
            </label>
            <select
              value={form.propertyType}
              onChange={(e) => updateField("propertyType", e.target.value)}
              className={inputClass}
            >
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Ownership Type</label>
            <select
              value={form.ownershipType}
              onChange={(e) => updateField("ownershipType", e.target.value)}
              className={inputClass}
            >
              <option value="">Select (Optional)</option>
              {OWNERSHIP_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Supplied Current Owner</label>
            <input
              type="text"
              value={form.currentOwnerName}
              onChange={(e) => updateField("currentOwnerName", e.target.value)}
              placeholder="Name as stated by seller"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Section 2: Location */}
      <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6 shadow-xs sm:p-8">
        <SectionHeader
          step="02"
          icon={MapPin}
          title="Location Details"
          subtitle="Provide the Indian state, district, and full street address."
        />

        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          <div>
            <label className={labelClass}>
              State / Union Territory <span className="text-[#438D93]">*</span>
            </label>
            <input
              type="text"
              required
              list="indian-states-list"
              value={form.state}
              onChange={(e) => updateField("state", e.target.value)}
              placeholder="e.g., West Bengal"
              className={inputClass}
            />
            <datalist id="indian-states-list">
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st} />
              ))}
            </datalist>
            {fieldErrors.state && (
              <p className="mt-1.5 text-xs text-[#DC2626]">
                {fieldErrors.state}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              District <span className="text-[#438D93]">*</span>
            </label>
            <input
              type="text"
              required
              value={form.district}
              onChange={(e) => updateField("district", e.target.value)}
              placeholder="e.g., North 24 Parganas"
              className={inputClass}
            />
            {fieldErrors.district && (
              <p className="mt-1.5 text-xs text-[#DC2626]">
                {fieldErrors.district}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>City / Town</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => updateField("city", e.target.value)}
              placeholder="e.g., Kolkata"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Locality / Mouza / Village</label>
            <input
              type="text"
              value={form.locality}
              onChange={(e) => updateField("locality", e.target.value)}
              placeholder="e.g., Salt Lake Sector V"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>PIN Code</label>
            <input
              type="text"
              maxLength={6}
              value={form.pincode}
              onChange={(e) => updateField("pincode", e.target.value)}
              placeholder="6-digit PIN"
              className={`font-mono-id ${inputClass}`}
            />
            {fieldErrors.pincode && (
              <p className="mt-1.5 text-xs text-[#DC2626]">
                {fieldErrors.pincode}
              </p>
            )}
          </div>

          <div className="sm:col-span-3">
            <label className={labelClass}>
              Full Property Address <span className="text-[#438D93]">*</span>
            </label>
            <textarea
              rows={2}
              required
              value={form.fullAddress}
              onChange={(e) => updateField("fullAddress", e.target.value)}
              placeholder="Complete street, plot, village/ward, and taluk/sub-division address"
              className="w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#111111] placeholder:text-[#9A9287] transition-colors focus:border-[#438D93] focus:bg-white focus:outline-none"
            />
            {fieldErrors.fullAddress && (
              <p className="mt-1.5 text-xs text-[#DC2626]">
                {fieldErrors.fullAddress}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Section 3: State Land Identifiers & Area */}
      <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6 shadow-xs sm:p-8">
        <SectionHeader
          step="03"
          icon={Ruler}
          title="Land Identifiers & Measurements"
          subtitle="Enter only the identifiers applicable to your state (all optional)."
        />

        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          <div>
            <label className={labelClass}>Survey Number</label>
            <input
              type="text"
              value={form.surveyNumber}
              onChange={(e) => updateField("surveyNumber", e.target.value)}
              placeholder="e.g., 104/2A"
              className={`font-mono-id ${inputClass}`}
            />
          </div>
          <div>
            <label className={labelClass}>Plot / Dag Number</label>
            <input
              type="text"
              value={form.plotNumber}
              onChange={(e) => updateField("plotNumber", e.target.value)}
              placeholder="e.g., 14"
              className={`font-mono-id ${inputClass}`}
            />
          </div>
          <div>
            <label className={labelClass}>Khata Number</label>
            <input
              type="text"
              value={form.khataNumber}
              onChange={(e) => updateField("khataNumber", e.target.value)}
              placeholder="Optional"
              className={`font-mono-id ${inputClass}`}
            />
          </div>
          <div>
            <label className={labelClass}>Khasra Number</label>
            <input
              type="text"
              value={form.khasraNumber}
              onChange={(e) => updateField("khasraNumber", e.target.value)}
              placeholder="Optional"
              className={`font-mono-id ${inputClass}`}
            />
          </div>
          <div>
            <label className={labelClass}>Khatian Number</label>
            <input
              type="text"
              value={form.khatianNumber}
              onChange={(e) => updateField("khatianNumber", e.target.value)}
              placeholder="Optional"
              className={`font-mono-id ${inputClass}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className={labelClass}>Area</label>
              <input
                type="number"
                min="0"
                step="any"
                value={form.area}
                onChange={(e) => updateField("area", e.target.value)}
                placeholder="2400"
                className={`tabular-nums ${inputClass}`}
              />
            </div>
            <div>
              <label className={labelClass}>Unit</label>
              <select
                value={form.areaUnit}
                onChange={(e) => updateField("areaUnit", e.target.value)}
                className={inputClass}
              >
                {AREA_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="sm:col-span-3">
            <label className={labelClass}>Notes / Context</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Optional background notes about transaction or seller history"
              className="w-full rounded-xl border border-[#D8D0C5] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#111111] placeholder:text-[#9A9287] transition-colors focus:border-[#438D93] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="h-12 rounded-full border border-[#111111]/25 bg-white px-7 text-sm font-medium text-[#111111] transition-colors hover:border-[#111111]"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-[#111111] px-8 text-sm font-medium text-white transition-colors hover:bg-[#2A2A2A] disabled:opacity-60"
        >
          {loading && <InlineSpinner size={15} />}
          <span>{submitLabel}</span>
        </button>
      </div>
    </form>
  );
};

export default PropertyForm;
