import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import api, { API_BASE_URL, getStoredToken } from "./api";
import type {
  Analysis,
  ApiResponse,
  Extraction,
  Finding,
  FindingSeverity,
  FindingStatus,
} from "../types/models";

export interface ReportMetadata {
  reportId: string;
  reportNumber: string;
  analysisId: string;
  analysisNumber: string;
  downloadPath: string;
  generatedAt: string;
  disclaimer: string;
}

export const extractDocument = async (
  documentId: string,
  options: { forceOcr?: boolean; language?: string } = {}
): Promise<{ extraction: Extraction; disclaimer: string }> => {
  const { data } = await api.post<
    ApiResponse<{ extraction: Extraction; disclaimer: string }>
  >(`/documents/${documentId}/extract`, options);
  return data.data;
};

export const getDocumentExtractions = async (
  documentId: string
): Promise<{ count: number; extractions: Extraction[] }> => {
  const { data } = await api.get<
    ApiResponse<{ count: number; extractions: Extraction[] }>
  >(`/documents/${documentId}/extractions`);
  return data.data;
};

export const getExtractionById = async (
  extractionId: string
): Promise<Extraction> => {
  const { data } = await api.get<ApiResponse<{ extraction: Extraction }>>(
    `/extractions/${extractionId}`
  );
  return data.data.extraction;
};

export const analyzeProperty = async (
  propertyId: string,
  documentIds?: string[]
): Promise<{
  analysis: Analysis;
  scoreExplanation: string;
  findings: Finding[];
  disclaimer: string;
}> => {
  const payload =
    Array.isArray(documentIds) && documentIds.length > 0
      ? { documentIds }
      : {};
  const { data } = await api.post<
    ApiResponse<{
      analysis: Analysis;
      scoreExplanation: string;
      findings: Finding[];
      disclaimer: string;
    }>
  >(`/properties/${propertyId}/analyze`, payload);
  return data.data;
};

export const getPropertyAnalyses = async (
  propertyId: string
): Promise<{ count: number; analyses: Analysis[] }> => {
  const { data } = await api.get<
    ApiResponse<{ count: number; analyses: Analysis[] }>
  >(`/properties/${propertyId}/analyses`);
  return data.data;
};

export const getAnalysisById = async (
  analysisId: string
): Promise<{ analysis: Analysis; disclaimer: string }> => {
  const { data } = await api.get<
    ApiResponse<{ analysis: Analysis; disclaimer: string }>
  >(`/analyses/${analysisId}`);
  return data.data;
};

export const getAnalysisFindings = async (
  analysisId: string,
  params: { severity?: FindingSeverity | ""; status?: FindingStatus | "" } = {}
): Promise<{ count: number; findings: Finding[] }> => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== null && String(v).trim() !== ""
    )
  );
  const { data } = await api.get<
    ApiResponse<{ count: number; findings: Finding[] }>
  >(`/analyses/${analysisId}/findings`, { params: cleanParams });
  return data.data;
};

export const prepareReport = async (
  analysisId: string
): Promise<ReportMetadata> => {
  const { data } = await api.post<ApiResponse<ReportMetadata>>(
    `/analyses/${analysisId}/report`
  );
  return data.data;
};

/**
 * Download an authenticated PDF report to device cache and open the native share sheet.
 */
export const downloadAndShareReportPdf = async (
  analysisId: string,
  analysisNumber = "REPORT",
  endpointPrefix = "/reports"
): Promise<string> => {
  const token = await getStoredToken();
  if (!token) {
    throw new Error("Authentication required to download report");
  }

  const baseDir = FileSystem.cacheDirectory ?? FileSystem.documentDirectory;
  if (!baseDir) {
    throw new Error("Device storage directory is unavailable");
  }

  const safeNumber = analysisNumber.replace(/[^A-Za-z0-9_-]/g, "_");
  const fileUri = `${baseDir}PropertyGuard-Report-${safeNumber}.pdf`;
  const downloadUrl = `${API_BASE_URL}${endpointPrefix}/${analysisId}/download`;

  const result = await FileSystem.downloadAsync(downloadUrl, fileUri, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (result.status !== 200) {
    throw new Error(`PDF download failed (HTTP ${result.status})`);
  }

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(result.uri, {
      mimeType: "application/pdf",
      dialogTitle: `PropertyGuard Report ${analysisNumber}`,
      UTI: "com.adobe.pdf",
    });
  }

  return result.uri;
};
