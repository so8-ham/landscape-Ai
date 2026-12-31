import express from "express";
import {
  createBlogPost,
  createJobOpening,
  deleteBlogPost,
  deleteJobOpening,
  getAdminApplications,
  getAdminBlogPosts,
  getAdminEnquiries,
  getAdminJobs,
  getPublicBlogPostBySlug,
  getPublicBlogPosts,
  getPublicJobs,
  getPublicSiteContent,
  submitContactEnquiry,
  submitJobApplication,
  updateApplicationStatus,
  updateBlogPost,
  updateEnquiryStatus,
  updateJobOpening,
  updateSiteContent,
} from "../controllers/cmsController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();
const adminGuard = [protect, authorize("ADMIN", "SUPER_ADMIN")];

// Public routes (/api/cms/*)
router.get("/content", getPublicSiteContent);
router.get("/blog", getPublicBlogPosts);
router.get("/blog/:slug", getPublicBlogPostBySlug);
router.get("/jobs", getPublicJobs);
router.post("/jobs/:id/apply", submitJobApplication);
router.post("/contact", submitContactEnquiry);

// Admin CMS routes (/api/cms/admin/*)
router.put("/admin/content", ...adminGuard, updateSiteContent);

router.get("/admin/blog", ...adminGuard, getAdminBlogPosts);
router.post("/admin/blog", ...adminGuard, createBlogPost);
router.put("/admin/blog/:id", ...adminGuard, updateBlogPost);
router.delete("/admin/blog/:id", ...adminGuard, deleteBlogPost);

router.get("/admin/jobs", ...adminGuard, getAdminJobs);
router.post("/admin/jobs", ...adminGuard, createJobOpening);
router.put("/admin/jobs/:id", ...adminGuard, updateJobOpening);
router.delete("/admin/jobs/:id", ...adminGuard, deleteJobOpening);

router.get("/admin/applications", ...adminGuard, getAdminApplications);
router.patch("/admin/applications/:id/status", ...adminGuard, updateApplicationStatus);

router.get("/admin/enquiries", ...adminGuard, getAdminEnquiries);
router.patch("/admin/enquiries/:id/status", ...adminGuard, updateEnquiryStatus);

export default router;
