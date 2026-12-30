import * as WebBrowser from "expo-web-browser";
import api from "./api";
import type {
  ApiResponse,
  DocumentRecord,
  DocumentType,
  PickedUploadFile,
} from "../types/models";

export const uploadPropertyDocuments = async (
  propertyId: string,
  files: PickedUploadFile[],
  documentType: DocumentType = "OTHER"
): Promise<DocumentRecord[]> => {
  const formData = new FormData();
  formData.append("documentType", documentType);

  const fieldName = files.length === 1 ? "file" : "files";
  for (const file of files) {
    // React Native FormData expects { uri, name, type }
    formData.append(fieldName, {
      uri: file.uri,
      name: file.name,
      type: file.type,
    } as unknown as Blob);
  }

  const { data } = await api.post<ApiResponse<{ documents: DocumentRecord[] }>>(
    `/properties/${propertyId}/documents`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    }
  );
  return data.data.documents;
};

export const getPropertyDocuments = async (
  propertyId: string
): Promise<{ count: number; documents: DocumentRecord[] }> => {
  const { data } = await api.get<
    ApiResponse<{ count: number; documents: DocumentRecord[] }>
  >(`/properties/${propertyId}/documents`);
  return data.data;
};

export const getDocumentById = async (
  documentId: string
): Promise<DocumentRecord> => {
  const { data } = await api.get<ApiResponse<{ document: DocumentRecord }>>(
    `/documents/${documentId}`
  );
  return data.data.document;
};

export const updateDocumentType = async (
  documentId: string,
  payload: { documentType: DocumentType; documentName?: string }
): Promise<DocumentRecord> => {
  const { data } = await api.put<ApiResponse<{ document: DocumentRecord }>>(
    `/documents/${documentId}`,
    payload
  );
  return data.data.document;
};

export const deleteDocument = async (
  documentId: string
): Promise<{ deletedId: string }> => {
  const { data } = await api.delete<ApiResponse<{ deletedId: string }>>(
    `/documents/${documentId}`
  );
  return data.data;
};

export const openSignedDocument = async (documentId: string): Promise<void> => {
  const { data } = await api.get<ApiResponse<{ downloadUrl?: string }>>(
    `/documents/${documentId}/download`
  );
  const signedUrl = data?.data?.downloadUrl;
  if (!signedUrl) {
    throw new Error(data?.message || "Signed download URL unavailable");
  }
  await WebBrowser.openBrowserAsync(signedUrl);
};
