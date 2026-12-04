export const LEGAL_DISCLAIMER =
  "Preliminary decision-support output only. PropertyGuard AI does not certify legal ownership, establish clear title, prove fraud, or guarantee safety. Detected discrepancies are potential risk indicators requiring verification against original records by a qualified property-law professional.";

export const PROPERTY_TYPES = [
  "Residential",
  "Commercial",
  "Agricultural",
  "Industrial",
  "Other",
];

export const OWNERSHIP_TYPES = [
  "Freehold",
  "Leasehold",
  "Joint",
  "Government",
  "Other",
];

export const AREA_UNITS = [
  "Square Feet",
  "Square Metres",
  "Acres",
  "Hectares",
  "Bigha",
  "Cents",
  "Guntha",
];

export const PROPERTY_STATUSES = ["DRAFT", "PROCESSING", "ANALYZED", "ARCHIVED"];

export const DOCUMENT_TYPE_OPTIONS = [
  { value: "SALE_DEED", label: "Sale Deed" },
  { value: "TITLE_DEED", label: "Title Deed" },
  { value: "ENCUMBRANCE_CERTIFICATE", label: "Encumbrance Certificate" },
  { value: "LAND_RECORD", label: "Land Record (ROR / 7/12)" },
  { value: "MUTATION_CERTIFICATE", label: "Mutation Certificate" },
  { value: "PROPERTY_TAX_RECEIPT", label: "Property Tax Receipt" },
  { value: "KHATA_CERTIFICATE", label: "Khata Certificate" },
  { value: "KHASRA_RECORD", label: "Khasra Record" },
  { value: "KHATIAN_RECORD", label: "Khatian Record" },
  { value: "SURVEY_DOCUMENT", label: "Survey Document / Map" },
  { value: "POWER_OF_ATTORNEY", label: "Power of Attorney" },
  { value: "OTHER", label: "Other Document" },
];

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

export const formatDate = (dateInput) => {
  if (!dateInput) return "—";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatDateTime = (dateInput) => {
  if (!dateInput) return "—";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatFileSize = (bytes) => {
  if (!bytes || Number.isNaN(Number(bytes))) return "—";
  const b = Number(bytes);
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
};

export const formatDocumentType = (type) => {
  if (!type) return "Other";
  const found = DOCUMENT_TYPE_OPTIONS.find((item) => item.value === type);
  return found ? found.label : type.replace(/_/g, " ");
};

export const getRiskBadgeClasses = (level) => {
  switch (level) {
    case "LOW":
      return "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]";
    case "MODERATE":
    case "MEDIUM":
      return "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]";
    case "HIGH":
      return "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]";
    case "CRITICAL":
      return "bg-[#FEF2F2] text-[#991B1B] border-[#FCA5A5]";
    default:
      return "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]";
  }
};

export const getStatusBadgeClasses = (status) => {
  switch (status) {
    case "ANALYZED":
    case "COMPLETED":
    case "RESOLVED":
      return "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]";
    case "PROCESSING":
    case "UNDER_REVIEW":
      return "bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]";
    case "FAILED":
      return "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]";
    case "ARCHIVED":
    case "DISMISSED":
      return "bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0]";
    default:
      return "bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]";
  }
};

export const extractErrorMessage = (err, fallback = "Something went wrong. Please try again.") => {
  return (
    err?.response?.data?.message ||
    err?.message ||
    fallback
  );
};

export const extractFieldErrors = (err) => {
  const list = err?.response?.data?.errors;
  if (!Array.isArray(list)) return {};
  const map = {};
  for (const item of list) {
    if (item?.field && item?.message && !map[item.field]) {
      map[item.field] = item.message;
    }
  }
  return map;
};
