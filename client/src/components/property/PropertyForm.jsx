import { useState } from "react";
import {
  AREA_UNITS,
  INDIAN_STATES,
  OWNERSHIP_TYPES,
  PROPERTY_TYPES,
} from "../../utils/formatDate.js";
import { InlineSpinner } from "../common/Loader.jsx";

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

  const inputClass =
    "min-h-[42px] w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      {/* Section 1: Basic Details */}
      <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
        <h2 className="text-sm font-semibold text-[#0F172A]">
          1. Property Classification
        </h2>
        <p className="mt-0.5 text-xs text-[#64748B]">
          Give this dossier a clear reference name and ownership category.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-3">
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              Property Name *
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
              <p className="mt-1 text-xs text-[#DC2626]">
                {fieldErrors.propertyName}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              Property Type *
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
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              Ownership Type
            </label>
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
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              Supplied Current Owner
            </label>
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
      <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
        <h2 className="text-sm font-semibold text-[#0F172A]">
          2. Location Details
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              State / Union Territory *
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
              <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.state}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              District *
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
              <p className="mt-1 text-xs text-[#DC2626]">
                {fieldErrors.district}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              City / Town
            </label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => updateField("city", e.target.value)}
              placeholder="e.g., Kolkata"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              Locality / Mouza / Village
            </label>
            <input
              type="text"
              value={form.locality}
              onChange={(e) => updateField("locality", e.target.value)}
              placeholder="e.g., Salt Lake Sector V"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              PIN Code
            </label>
            <input
              type="text"
              maxLength={6}
              value={form.pincode}
              onChange={(e) => updateField("pincode", e.target.value)}
              placeholder="6-digit PIN"
              className={`font-mono-id ${inputClass}`}
            />
            {fieldErrors.pincode && (
              <p className="mt-1 text-xs text-[#DC2626]">
                {fieldErrors.pincode}
              </p>
            )}
          </div>

          <div className="sm:col-span-3">
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              Full Property Address *
            </label>
            <textarea
              rows={2}
              required
              value={form.fullAddress}
              onChange={(e) => updateField("fullAddress", e.target.value)}
              placeholder="Complete street, plot, village/ward, and taluk/sub-division address"
              className="w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
            />
            {fieldErrors.fullAddress && (
              <p className="mt-1 text-xs text-[#DC2626]">
                {fieldErrors.fullAddress}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Section 3: State Land Identifiers & Area */}
      <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
        <h2 className="text-sm font-semibold text-[#0F172A]">
          3. Land Identifiers & Measurements
        </h2>
        <p className="mt-0.5 text-xs text-[#64748B]">
          Enter only the identifiers applicable to your state (all optional).
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              Survey Number
            </label>
            <input
              type="text"
              value={form.surveyNumber}
              onChange={(e) => updateField("surveyNumber", e.target.value)}
              placeholder="e.g., 104/2A"
              className={`font-mono-id ${inputClass}`}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              Plot / Dag Number
            </label>
            <input
              type="text"
              value={form.plotNumber}
              onChange={(e) => updateField("plotNumber", e.target.value)}
              placeholder="e.g., 14"
              className={`font-mono-id ${inputClass}`}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              Khata Number
            </label>
            <input
              type="text"
              value={form.khataNumber}
              onChange={(e) => updateField("khataNumber", e.target.value)}
              className={`font-mono-id ${inputClass}`}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              Khasra Number
            </label>
            <input
              type="text"
              value={form.khasraNumber}
              onChange={(e) => updateField("khasraNumber", e.target.value)}
              className={`font-mono-id ${inputClass}`}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              Khatian Number
            </label>
            <input
              type="text"
              value={form.khatianNumber}
              onChange={(e) => updateField("khatianNumber", e.target.value)}
              className={`font-mono-id ${inputClass}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#334155]">
                Area
              </label>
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
              <label className="mb-1.5 block text-xs font-medium text-[#334155]">
                Unit
              </label>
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
            <label className="mb-1.5 block text-xs font-medium text-[#334155]">
              Notes / Context
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Optional background notes about transaction or seller history"
              className="w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F766E] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[42px] rounded-md border border-[#D1D5DB] bg-white px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#F8FAFC]"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#0F766E] px-5 py-2 text-sm font-medium text-white hover:bg-[#115E59] disabled:opacity-60"
        >
          {loading && <InlineSpinner size={15} />}
          <span>{submitLabel}</span>
        </button>
      </div>
    </form>
  );
};

export default PropertyForm;
