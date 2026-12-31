import api from "./api.js";

// Public CMS reads & form submissions
export const getSiteContent = async () => {
  const { data } = await api.get("/cms/content");
  return data.data.content;
};

export const getBlogPosts = async (category = "All") => {
  const { data } = await api.get("/cms/blog", {
    params: category && category !== "All" ? { category } : undefined,
  });
  return data.data.posts;
};

export const getBlogPostBySlug = async (slug) => {
  const { data } = await api.get(`/cms/blog/${slug}`);
  return data.data.post;
};

export const getJobOpenings = async () => {
  const { data } = await api.get("/cms/jobs");
  return data.data.jobs;
};

export const submitJobApplication = async (jobId, payload) => {
  const { data } = await api.post(`/cms/jobs/${jobId}/apply`, payload);
  return data.data.application;
};

export const submitContactEnquiry = async (payload) => {
  const { data } = await api.post("/cms/contact", payload);
  return data;
};

// Admin CMS management APIs
export const updateAdminSiteContent = async (payload) => {
  const { data } = await api.put("/cms/admin/content", payload);
  return data.data.content;
};

export const getAdminBlogPosts = async () => {
  const { data } = await api.get("/cms/admin/blog");
  return data.data.posts;
};

export const createAdminBlogPost = async (payload) => {
  const { data } = await api.post("/cms/admin/blog", payload);
  return data.data.post;
};

export const updateAdminBlogPost = async (id, payload) => {
  const { data } = await api.put(`/cms/admin/blog/${id}`, payload);
  return data.data.post;
};

export const deleteAdminBlogPost = async (id) => {
  const { data } = await api.delete(`/cms/admin/blog/${id}`);
  return data.data;
};

export const getAdminJobs = async () => {
  const { data } = await api.get("/cms/admin/jobs");
  return data.data.jobs;
};

export const createAdminJob = async (payload) => {
  const { data } = await api.post("/cms/admin/jobs", payload);
  return data.data.job;
};

export const updateAdminJob = async (id, payload) => {
  const { data } = await api.put(`/cms/admin/jobs/${id}`, payload);
  return data.data.job;
};

export const deleteAdminJob = async (id) => {
  const { data } = await api.delete(`/cms/admin/jobs/${id}`);
  return data.data;
};

export const getAdminApplications = async () => {
  const { data } = await api.get("/cms/admin/applications");
  return data.data.applications;
};

export const updateAdminApplicationStatus = async (id, status) => {
  const { data } = await api.patch(`/cms/admin/applications/${id}/status`, { status });
  return data.data.application;
};

export const getAdminEnquiries = async () => {
  const { data } = await api.get("/cms/admin/enquiries");
  return data.data.enquiries;
};

export const updateAdminEnquiryStatus = async (id, status) => {
  const { data } = await api.patch(`/cms/admin/enquiries/${id}/status`, { status });
  return data.data.enquiry;
};
