export type AccountType = "INDIVIDUAL" | "BUSINESS";

export type UserRole = "USER" | "ADMIN" | "SUPER_ADMIN";

export type PropertyType =
  | "Residential"
  | "Commercial"
  | "Agricultural"
  | "Industrial"
  | "Other";

export type OwnershipType =
  | "Freehold"
  | "Leasehold"
  | "Joint"
  | "Government"
  | "Other";

export type AreaUnit =
  | "Square Feet"
  | "Square Metres"
  | "Acres"
  | "Hectares"
  | "Bigha"
  | "Cents"
  | "Guntha";

export type PropertyStatus = "DRAFT" | "PROCESSING" | "ANALYZED" | "ARCHIVED";

export type DocumentType =
  | "SALE_DEED"
  | "TITLE_DEED"
  | "ENCUMBRANCE_CERTIFICATE"
  | "LAND_RECORD"
  | "MUTATION_CERTIFICATE"
  | "PROPERTY_TAX_RECEIPT"
  | "KHATA_CERTIFICATE"
  | "KHASRA_RECORD"
  | "KHATIAN_RECORD"
  | "SURVEY_DOCUMENT"
  | "POWER_OF_ATTORNEY"
  | "OTHER";

export type ProcessingStatus = "UPLOADED" | "PROCESSING" | "COMPLETED" | "FAILED";

export type JobStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";

export type RiskLevel = "LOW" | "MODERATE" | "HIGH" | "CRITICAL";

export type FindingSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type FindingStatus = "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "DISMISSED";

export type FindingType =
  | "OWNER_MISMATCH"
  | "SURVEY_NUMBER_MISMATCH"
  | "AREA_MISMATCH"
  | "REGISTRATION_DETAILS_MISMATCH"
  | "MISSING_DOCUMENT"
  | "MISSING_INFORMATION"
  | "DOCUMENT_DATE_INCONSISTENCY"
  | "LOW_EXTRACTION_CONFIDENCE"
  | "POSSIBLE_ENCUMBRANCE_INDICATOR"
  | "MANUAL_REVIEW_REQUIRED";

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: ApiFieldError[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string | null;
  accountType: AccountType;
  businessName: string | null;
  role: UserRole;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  propertyCount?: number;
  documentCount?: number;
  analysisCount?: number;
}

export interface AnalysisSummaryRef {
  _id: string;
  analysisNumber: string;
  analysisStatus: JobStatus;
  riskScore: number | null;
  riskLevel: RiskLevel | null;
  totalFindings?: number;
  completedAt?: string | null;
}

export interface Property {
  _id: string;
  userId: string | Pick<User, "_id" | "name" | "email" | "accountType" | "businessName">;
  propertyName: string;
  propertyType: PropertyType;
  ownershipType: OwnershipType | null;
  state: string;
  district: string;
  city: string;
  locality: string;
  fullAddress: string;
  pincode: string | null;
  surveyNumber: string | null;
  plotNumber: string | null;
  khataNumber: string | null;
  khasraNumber: string | null;
  khatianNumber: string | null;
  area: number | null;
  areaUnit: AreaUnit | null;
  currentOwnerName: string;
  description: string;
  status: PropertyStatus;
  latestAnalysisId?: AnalysisSummaryRef | string | null;
  documentCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentRecord {
  _id: string;
  userId: string | Pick<User, "_id" | "name" | "email">;
  propertyId: string | Pick<Property, "_id" | "propertyName" | "state" | "district">;
  documentName: string;
  documentType: DocumentType;
  storageProvider: "Cloudinary";
  mimeType: string;
  fileSize: number;
  pageCount: number | null;
  processingStatus: ProcessingStatus;
  ocrStatus: JobStatus;
  uploadedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface PageReference {
  fieldName: string;
  pageNumber: number;
  extractedValue: string | null;
  textSnippet: string | null;
}

export interface Extraction {
  _id: string;
  userId: string;
  propertyId: string;
  documentId: string | Pick<DocumentRecord, "_id" | "documentName" | "documentType" | "mimeType" | "pageCount">;
  rawText: string | null;
  documentCategory: DocumentType | null;
  classificationConfidence: number | null;
  ownerNames: string[];
  sellerNames: string[];
  buyerNames: string[];
  surveyNumber: string | null;
  plotNumber: string | null;
  khataNumber: string | null;
  khasraNumber: string | null;
  khatianNumber: string | null;
  propertyArea: number | null;
  areaUnit: string | null;
  registrationNumber: string | null;
  registrationDate: string | null;
  documentDate: string | null;
  issuingAuthority: string | null;
  extractedFields: Record<string, unknown>;
  fieldConfidence: Record<string, number>;
  pageReferences: PageReference[];
  aiModel: string | null;
  extractionVersion: number;
  status: JobStatus;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FindingEvidence {
  documentId: string | Pick<DocumentRecord, "_id" | "documentName" | "documentType">;
  pageNumber: number;
  fieldName: string | null;
  extractedValue: string | null;
  textSnippet: string | null;
  confidence: number | null;
}

export interface Finding {
  _id: string;
  userId: string;
  propertyId: string | Pick<Property, "_id" | "propertyName" | "state" | "district">;
  analysisId: string | Pick<Analysis, "_id" | "analysisNumber" | "riskScore" | "riskLevel">;
  findingType: FindingType;
  category: string;
  title: string;
  description: string;
  severity: FindingSeverity;
  status: FindingStatus;
  affectedDocumentIds: Array<string | Pick<DocumentRecord, "_id" | "documentName" | "documentType">>;
  fieldName: string | null;
  expectedValue: string | null;
  detectedValue: string | null;
  evidence: FindingEvidence[];
  confidence: number | null;
  scoreContribution: number;
  recommendation: string | null;
  reviewedBy: string | Pick<User, "_id" | "name" | "email" | "role"> | null;
  reviewedAt: string | null;
  reviewNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Analysis {
  _id: string;
  userId: string | Pick<User, "_id" | "name" | "email" | "accountType">;
  propertyId: string | Pick<Property, "_id" | "propertyName" | "propertyType" | "state" | "district" | "status">;
  analysisNumber: string;
  documentIds: Array<string | Pick<DocumentRecord, "_id" | "documentName" | "documentType" | "mimeType" | "processingStatus" | "ocrStatus">>;
  extractionIds: Array<string | Partial<Extraction>>;
  analysisStatus: JobStatus;
  totalDocuments: number;
  totalFindings: number;
  criticalRiskCount: number;
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  riskScore: number | null;
  riskLevel: RiskLevel | null;
  comparisonSummary: string | null;
  aiSummary: string | null;
  recommendations: string[];
  analysisVersion: number;
  errorMessage: string | null;
  durationMs?: number | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  totalUsers: number;
  individualUsers: number;
  businessUsers: number;
  totalProperties: number;
  totalDocuments: number;
  totalAnalyses: number;
  completedAnalyses: number;
  processingAnalyses: number;
  failedAnalyses: number;
  totalFindings: number;
}

export interface AdminActivityLog {
  _id: string;
  adminId: Pick<User, "_id" | "name" | "email" | "role"> | string;
  actionType: string;
  targetType: string;
  targetId: string | null;
  outcome: "SUCCESS" | "FAILED";
  reason: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface AdminSystemHealth {
  backendStatus: string;
  environment: string;
  uptimeSeconds: number;
  timestamp: string;
  database: {
    connected: boolean;
    readyState: number;
    status: string;
    database: string | null;
  };
  cloudinary: {
    configured: boolean;
    reachable: boolean;
    message: string;
  };
  ai: {
    provider: string;
    configured: boolean;
    model: string;
  };
  errorMetrics: {
    total4xxErrors: number;
    total5xxErrors: number;
    lastErrorAt: string | null;
  };
  storageUsage: {
    totalFiles: number;
    totalBytes: number;
  };
}

export interface PickedUploadFile {
  uri: string;
  name: string;
  type: string;
  size?: number;
}
