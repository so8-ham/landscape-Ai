import api from "./api.js";

export const extractDocument = async (documentId, options = {}) => {
  const { data } = await api.post(`/documents/${documentId}/extract`, options);
  return data.data;
};

export const getDocumentExtractions = async (documentId) => {
  const { data } = await api.get(`/documents/${documentId}/extractions`);
  return data.data;
};

export const getExtractionById = async (extractionId) => {
  const { data } = await api.get(`/extractions/${extractionId}`);
  return data.data.extraction;
};

export const analyzeProperty = async (propertyId, documentIds = null) => {
  const payload =
    Array.isArray(documentIds) && documentIds.length > 0
      ? { documentIds }
      : {};
  const { data } = await api.post(`/properties/${propertyId}/analyze`, payload);
  return data.data;
};

export const getPropertyAnalyses = async (propertyId) => {
  const { data } = await api.get(`/properties/${propertyId}/analyses`);
  return data.data;
};

export const getAnalysisById = async (analysisId) => {
  const { data } = await api.get(`/analyses/${analysisId}`);
  return data.data;
};

export const getAnalysisFindings = async (analysisId, params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== null && String(v).trim() !== ""
    )
  );
  const { data } = await api.get(`/analyses/${analysisId}/findings`, {
    params: cleanParams,
  });
  return data.data;
};

export const prepareReport = async (analysisId) => {
  const { data } = await api.post(`/analyses/${analysisId}/report`);
  return data.data;
};

export const downloadReportBlob = async (analysisId, analysisNumber = "REPORT") => {
  const response = await api.get(`/reports/${analysisId}/download`, {
    responseType: "blob",
  });

  const blob = new Blob([response.data], { type: "application/pdf" });
  const blobUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = `PropertyGuard-Report-${analysisNumber}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
};
