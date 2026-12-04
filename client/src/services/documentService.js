import api from "./api.js";

export const uploadPropertyDocuments = async (
  propertyId,
  files,
  documentType = "OTHER",
  onUploadProgress
) => {
  const formData = new FormData();
  formData.append("documentType", documentType);

  if (files.length === 1) {
    formData.append("file", files[0]);
  } else {
    files.forEach((file) => formData.append("files", file));
  }

  const { data } = await api.post(
    `/properties/${propertyId}/documents`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress,
    }
  );
  return data.data.documents;
};

export const getPropertyDocuments = async (propertyId) => {
  const { data } = await api.get(`/properties/${propertyId}/documents`);
  return data.data;
};

export const getDocumentById = async (documentId) => {
  const { data } = await api.get(`/documents/${documentId}`);
  return data.data.document;
};

export const updateDocumentType = async (documentId, payload) => {
  const { data } = await api.put(`/documents/${documentId}`, payload);
  return data.data.document;
};

export const deleteDocument = async (documentId) => {
  const { data } = await api.delete(`/documents/${documentId}`);
  return data.data;
};

/**
 * Handles both Cloudinary signed URL JSON responses and binary blob streams from local fallback.
 */
export const downloadDocument = async (documentId, fallbackName = "document") => {
  const response = await api.get(`/documents/${documentId}/download`, {
    responseType: "blob",
  });

  const contentType = response.headers["content-type"] || "";
  if (contentType.includes("application/json")) {
    const text = await response.data.text();
    const parsed = JSON.parse(text);
    const signedUrl = parsed?.data?.downloadUrl;
    if (signedUrl) {
      window.open(signedUrl, "_blank", "noopener,noreferrer");
      return;
    }
    throw new Error(parsed?.message || "Download URL unavailable");
  }

  const blobUrl = window.URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = fallbackName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
};
