import SiteContent from "../models/SiteContent.js";
import BlogPost from "../models/BlogPost.js";
import JobOpening from "../models/JobOpening.js";
import JobApplication from "../models/JobApplication.js";
import ContactEnquiry from "../models/ContactEnquiry.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";
import { logAdminAction } from "../utils/adminLogger.js";

const slugify = (text = "") =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || `post-${Date.now()}`;

const ensureSeededCms = async () => {
  let content = await SiteContent.findOne({ key: "default" });
  if (!content) {
    content = await SiteContent.create({ key: "default" });
  }

  const blogCount = await BlogPost.countDocuments();
  if (blogCount === 0) {
    await BlogPost.insertMany([
      {
        title: "5 Common Red Flags in Indian Property Sale Deeds",
        slug: "5-common-red-flags-in-indian-property-sale-deeds",
        category: "Due Diligence",
        excerpt:
          "Before paying a token advance, verify owner continuity, plot boundaries, area units, and encumbrance dates carefully.",
        content:
          "Buying property in India involves reviewing multiple historical documents issued by different authorities. The five most common discrepancies buyers encounter include:\n\n1. Owner Name Mismatches: Minor spelling variations or missing co-owners between the previous Sale Deed and the latest mutation record.\n\n2. Area Discrepancies: A Sale Deed quoting built-up area while an Encumbrance Certificate or Tax Receipt references plot area in a different unit.\n\n3. Survey / Khata / Khasra Changes: Unrecorded subdivisions or formatting differences that make parcels hard to reconcile.\n\n4. Missing Encumbrance Certificate Periods: Gaps in EC coverage that could conceal an active mortgage or lien.\n\n5. Registration Date Inconsistencies: Undated annexures or conflicting execution and registration dates.\n\nPropertyGuard AI flags these indicators early so you can take a clean, evidence-cited brief to a qualified property-law advocate.",
        authorName: "PropertyGuard Legal Desk",
        published: true,
      },
      {
        title: "Understanding Khata, Khasra & Khatian Across Indian States",
        slug: "understanding-khata-khasra-khatian-across-indian-states",
        category: "Land Records",
        excerpt:
          "A concise guide to how state revenue identifiers map to the same parcel of land from Karnataka to West Bengal.",
        content:
          "Indian land records are managed at the state level, which means the same concept often carries different names:\n\n• Khata (Karnataka): An account maintained by the municipal corporation detailing the property owner, size, and tax assessment.\n\n• Khasra (North India): A plot-level survey number used in rural and semi-urban revenue records.\n\n• Khatian / Porcha (West Bengal, Bihar, Odisha): The Record of Rights listing plot ownership and shares.\n\n• Survey Number (All India): A unique number assigned by local revenue departments to identify land parcels.\n\nPropertyGuard AI supports all of these identifiers flexibly inside every property dossier without forcing irrelevant state fields.",
        authorName: "Research Team",
        published: true,
      },
      {
        title: "Why Preliminary AI Checks Complement Property Lawyers",
        slug: "why-preliminary-ai-checks-complement-property-lawyers",
        category: "Product News",
        excerpt:
          "Automated OCR and cross-document comparisons accelerate document prep while advocates focus on legal interpretation.",
        content:
          "Legal verification requires professional judgment, original document inspection, and sub-registrar searches. Automated platforms do not replace advocates—instead, they eliminate hours of manual reading by organizing scanned deeds, normalizing identifiers, and surfacing page-level discrepancies immediately.\n\nWith PropertyGuard AI, buyers and law firms walk into consultations with a structured, auditable PDF brief.",
        authorName: "Soham Mandal",
        published: true,
      },
    ]);
  }

  const jobCount = await JobOpening.countDocuments();
  if (jobCount === 0) {
    await JobOpening.insertMany([
      {
        title: "Full-Stack MERN Engineer",
        department: "Engineering",
        location: "Remote / Kolkata",
        type: "Full-time",
        description:
          "Build reliable document-processing pipelines, secure REST APIs, and responsive legal-tech interfaces.",
        requirements: [
          "Strong experience with React, Node.js, Express, and MongoDB",
          "Familiarity with REST security, JWT, and file upload workflows",
          "Eye for clean, accessible UI/UX",
        ],
        isActive: true,
      },
      {
        title: "Legal Research Intern (Real Estate)",
        department: "Legal Research",
        location: "Remote",
        type: "Internship",
        description:
          "Help map state-specific Indian land record terminology and design clear due-diligence review checklists.",
        requirements: [
          "Currently pursuing LLB / LLM or equivalent legal studies",
          "Interest in property law and real-estate documentation",
          "Clear written communication skills",
        ],
        isActive: true,
      },
    ]);
  }

  return content;
};

// ─── Public CMS Endpoints ─────────────────────────────────────────────────────

export const getPublicSiteContent = asyncHandler(async (req, res) => {
  const content = await ensureSeededCms();
  return sendSuccess(res, 200, "Site content retrieved successfully", {
    content,
  });
});

export const getPublicBlogPosts = asyncHandler(async (req, res) => {
  await ensureSeededCms();
  const filter = { published: true };
  if (req.query.category && req.query.category !== "All") {
    filter.category = req.query.category;
  }
  const posts = await BlogPost.find(filter)
    .sort({ publishedAt: -1, createdAt: -1 })
    .lean();

  return sendSuccess(res, 200, "Blog posts retrieved successfully", { posts });
});

export const getPublicBlogPostBySlug = asyncHandler(async (req, res) => {
  const post = await BlogPost.findOne({
    slug: req.params.slug,
    published: true,
  }).lean();
  if (!post) {
    return sendError(res, 404, "Article not found");
  }
  return sendSuccess(res, 200, "Blog post retrieved successfully", { post });
});

export const getPublicJobs = asyncHandler(async (req, res) => {
  await ensureSeededCms();
  const jobs = await JobOpening.find({ isActive: true })
    .sort({ createdAt: -1 })
    .lean();
  return sendSuccess(res, 200, "Job openings retrieved successfully", { jobs });
});

export const submitJobApplication = asyncHandler(async (req, res) => {
  const job = await JobOpening.findById(req.params.id);
  if (!job || !job.isActive) {
    return sendError(res, 404, "Job opening not found or no longer active");
  }

  const { name, email, phone, resumeUrl, coverLetter } = req.body;
  if (!name || !email) {
    return sendError(res, 400, "Name and email are required to apply");
  }

  const application = await JobApplication.create({
    jobId: job._id,
    jobTitle: job.title,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: (phone || "").trim(),
    resumeUrl: (resumeUrl || "").trim(),
    coverLetter: (coverLetter || "").trim(),
  });

  return sendSuccess(res, 201, "Application submitted successfully", {
    application,
  });
});

export const submitContactEnquiry = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !email || !subject || !message) {
    return sendError(
      res,
      400,
      "Name, email, subject, and message are all required"
    );
  }

  const enquiry = await ContactEnquiry.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: (phone || "").trim(),
    subject: subject.trim(),
    message: message.trim(),
  });

  return sendSuccess(
    res,
    201,
    "Thank you! Your enquiry has been received by our team.",
    { enquiry }
  );
});

// ─── Admin CMS Endpoints ──────────────────────────────────────────────────────

export const updateSiteContent = asyncHandler(async (req, res) => {
  const content = await ensureSeededCms();
  const allowedSections = [
    "brand",
    "home",
    "about",
    "services",
    "clients",
    "testimonials",
    "faqs",
    "contact",
    "legal",
  ];

  for (const section of allowedSections) {
    if (req.body[section] !== undefined) {
      content[section] = req.body[section];
      content.markModified(section);
    }
  }
  content.updatedBy = req.user._id;
  await content.save();

  await logAdminAction({
    adminId: req.user._id,
    actionType: "CMS_CONTENT_UPDATED",
    targetType: "SITE_CONTENT",
    targetId: content._id,
    outcome: "SUCCESS",
    reason: "Updated live website CMS content",
    req,
  });

  return sendSuccess(res, 200, "Website content updated successfully", {
    content,
  });
});

export const getAdminBlogPosts = asyncHandler(async (req, res) => {
  await ensureSeededCms();
  const posts = await BlogPost.find({}).sort({ createdAt: -1 }).lean();
  return sendSuccess(res, 200, "Admin blog posts retrieved", { posts });
});

export const createBlogPost = asyncHandler(async (req, res) => {
  const { title, category, excerpt, content, coverImageUrl, authorName, published } =
    req.body;
  if (!title || !excerpt || !content) {
    return sendError(res, 400, "Title, excerpt, and content are required");
  }

  let slug = slugify(req.body.slug || title);
  const exists = await BlogPost.findOne({ slug });
  if (exists) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  const post = await BlogPost.create({
    title: title.trim(),
    slug,
    category: (category || "Insights").trim(),
    excerpt: excerpt.trim(),
    content,
    coverImageUrl: (coverImageUrl || "").trim(),
    authorName: (authorName || req.user?.name || "PropertyGuard Editorial").trim(),
    published: published !== undefined ? Boolean(published) : true,
    publishedAt: new Date(),
  });

  return sendSuccess(res, 201, "Blog post created", { post });
});

export const updateBlogPost = asyncHandler(async (req, res) => {
  const post = await BlogPost.findById(req.params.id);
  if (!post) return sendError(res, 404, "Blog post not found");

  const fields = [
    "title",
    "category",
    "excerpt",
    "content",
    "coverImageUrl",
    "authorName",
    "published",
  ];
  for (const field of fields) {
    if (req.body[field] !== undefined) {
      post[field] = req.body[field];
    }
  }
  await post.save();

  return sendSuccess(res, 200, "Blog post updated", { post });
});

export const deleteBlogPost = asyncHandler(async (req, res) => {
  const deleted = await BlogPost.findByIdAndDelete(req.params.id);
  if (!deleted) return sendError(res, 404, "Blog post not found");
  return sendSuccess(res, 200, "Blog post deleted", { deletedId: req.params.id });
});

export const getAdminJobs = asyncHandler(async (req, res) => {
  await ensureSeededCms();
  const jobs = await JobOpening.find({}).sort({ createdAt: -1 }).lean();
  return sendSuccess(res, 200, "Job openings retrieved", { jobs });
});

export const createJobOpening = asyncHandler(async (req, res) => {
  const { title, department, location, type, description, requirements, isActive } =
    req.body;
  if (!title || !description) {
    return sendError(res, 400, "Title and description are required");
  }

  const job = await JobOpening.create({
    title: title.trim(),
    department: (department || "Engineering").trim(),
    location: (location || "Remote").trim(),
    type: type || "Full-time",
    description,
    requirements: Array.isArray(requirements)
      ? requirements.filter(Boolean)
      : String(requirements || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  return sendSuccess(res, 201, "Job opening created", { job });
});

export const updateJobOpening = asyncHandler(async (req, res) => {
  const job = await JobOpening.findById(req.params.id);
  if (!job) return sendError(res, 404, "Job opening not found");

  const fields = ["title", "department", "location", "type", "description", "isActive"];
  for (const field of fields) {
    if (req.body[field] !== undefined) job[field] = req.body[field];
  }
  if (req.body.requirements !== undefined) {
    job.requirements = Array.isArray(req.body.requirements)
      ? req.body.requirements.filter(Boolean)
      : String(req.body.requirements || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
  }
  await job.save();
  return sendSuccess(res, 200, "Job opening updated", { job });
});

export const deleteJobOpening = asyncHandler(async (req, res) => {
  const deleted = await JobOpening.findByIdAndDelete(req.params.id);
  if (!deleted) return sendError(res, 404, "Job opening not found");
  return sendSuccess(res, 200, "Job opening deleted", { deletedId: req.params.id });
});

export const getAdminApplications = asyncHandler(async (req, res) => {
  const applications = await JobApplication.find({})
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  return sendSuccess(res, 200, "Job applications retrieved", { applications });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const app = await JobApplication.findById(req.params.id);
  if (!app) return sendError(res, 404, "Application not found");
  if (["NEW", "REVIEWED", "SHORTLISTED", "REJECTED"].includes(req.body.status)) {
    app.status = req.body.status;
    await app.save();
  }
  return sendSuccess(res, 200, "Application status updated", { application: app });
});

export const getAdminEnquiries = asyncHandler(async (req, res) => {
  const enquiries = await ContactEnquiry.find({})
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  return sendSuccess(res, 200, "Contact enquiries retrieved", { enquiries });
});

export const updateEnquiryStatus = asyncHandler(async (req, res) => {
  const enquiry = await ContactEnquiry.findById(req.params.id);
  if (!enquiry) return sendError(res, 404, "Enquiry not found");
  if (["NEW", "IN_PROGRESS", "RESOLVED"].includes(req.body.status)) {
    enquiry.status = req.body.status;
    await enquiry.save();
  }
  return sendSuccess(res, 200, "Enquiry status updated", { enquiry });
});
