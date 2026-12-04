import api from "./api.js";

export const createProperty = async (payload) => {
  const { data } = await api.post("/properties", payload);
  return data.data.property;
};

export const getProperties = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== null && String(v).trim() !== ""
    )
  );
  const { data } = await api.get("/properties", { params: cleanParams });
  return data.data;
};

export const getPropertyById = async (id) => {
  const { data } = await api.get(`/properties/${id}`);
  return data.data;
};

export const updateProperty = async (id, payload) => {
  const { data } = await api.put(`/properties/${id}`, payload);
  return data.data.property;
};

export const deleteProperty = async (id, { force = false } = {}) => {
  const { data } = await api.delete(`/properties/${id}`, {
    params: force ? { force: true } : {},
  });
  return data;
};
