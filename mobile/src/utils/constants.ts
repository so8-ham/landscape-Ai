import type {
  AreaUnit,
  DocumentType,
  OwnershipType,
  PropertyStatus,
  PropertyType,
} from "../types/models";

export const LEGAL_DISCLAIMER =
  "Preliminary decision-support output only. PropertyGuard AI does not certify legal ownership, establish clear title, prove fraud, or guarantee safety. Detected discrepancies are potential risk indicators requiring verification against original records by a qualified property-law professional.";

export const PROPERTY_TYPES: PropertyType[] = [
  "Residential",
  "Commercial",
  "Agricultural",
  "Industrial",
  "Other",
];

export const OWNERSHIP_TYPES: OwnershipType[] = [
  "Freehold",
  "Leasehold",
  "Joint",
  "Government",
  "Other",
];

export const AREA_UNITS: AreaUnit[] = [
  "Square Feet",
  "Square Metres",
  "Acres",
  "Hectares",
  "Bigha",
  "Cents",
  "Guntha",
];

export const PROPERTY_STATUSES: PropertyStatus[] = [
  "DRAFT",
  "PROCESSING",
  "ANALYZED",
  "ARCHIVED",
];

export const DOCUMENT_TYPE_OPTIONS: Array<{ value: DocumentType; label: string }> = [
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

export const INDIAN_STATES: string[] = [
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

export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024;
export const ALLOWED_UPLOAD_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];
