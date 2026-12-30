import api from "./api";
import type {
  AnalysisSummaryRef,
  ApiResponse,
  AreaUnit,
  OwnershipType,
  Pagination,
  Property,
  PropertyStatus,
  PropertyType,
} from "../types/models";

export interface PropertyQueryParams {
  state?: string;
  district?: string;
  propertyType?: PropertyType | "";
  status?: PropertyStatus | "";
  search?: string;
  page?: number;
  limit?: number;
}

export interface PropertyPayload {
  propertyName: string;
  propertyType: PropertyType;
  ownershipType?: OwnershipType | null;
  state: string;
  district: string;
  city?: string;
  locality?: string;
  fullAddress: string;
  pincode?: string | null;
  surveyNumber?: string | null;
  plotNumber?: string | null;
  khataNumber?: string | null;
  khasraNumber?: string | null;
  khatianNumber?: string | null;
  area?: number | null;
  areaUnit?: AreaUnit | null;
  currentOwnerName?: string;
  description?: string;
}

export interface PropertiesListResponse {
  properties: Property[];
  pagination: Pagination;
}

export interface PropertyDetailResponse {
  property: Property;
  summary: {
    documentsCount: number;
    analysesCount: number;
    latestAnalysis: AnalysisSummaryRef | null;
  };
}

const cleanParams = (params: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== null && String(v).trim() !== ""
    )
  );

export const createProperty = async (
  payload: PropertyPayload
): Promise<Property> => {
  const { data } = await api.post<ApiResponse<{ property: Property }>>(
    "/properties",
    payload
  );
  return data.data.property;
};

export const getProperties = async (
  params: PropertyQueryParams = {}
): Promise<PropertiesListResponse> => {
  const { data } = await api.get<ApiResponse<PropertiesListResponse>>(
    "/properties",
    { params: cleanParams(params as Record<string, unknown>) }
  );
  return data.data;
};

export const getPropertyById = async (
  id: string
): Promise<PropertyDetailResponse> => {
  const { data } = await api.get<ApiResponse<PropertyDetailResponse>>(
    `/properties/${id}`
  );
  return data.data;
};

export const updateProperty = async (
  id: string,
  payload: Partial<PropertyPayload> & { status?: PropertyStatus }
): Promise<Property> => {
  const { data } = await api.put<ApiResponse<{ property: Property }>>(
    `/properties/${id}`,
    payload
  );
  return data.data.property;
};

export const deleteProperty = async (
  id: string,
  options: { force?: boolean } = {}
): Promise<ApiResponse<{ archived?: boolean; property?: Property; deletedId?: string }>> => {
  const { data } = await api.delete<
    ApiResponse<{ archived?: boolean; property?: Property; deletedId?: string }>
  >(`/properties/${id}`, {
    params: options.force ? { force: true } : {},
  });
  return data;
};
