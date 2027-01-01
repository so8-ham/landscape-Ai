import { useCallback, useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import {
  createAdminBlogPost,
  createAdminJob,
  deleteAdminBlogPost,
  deleteAdminJob,
  getAdminApplications,
  getAdminBlogPosts,
  getAdminEnquiries,
  getAdminJobs,
  getSiteContent,
  updateAdminApplicationStatus,
  updateAdminEnquiryStatus,
  updateAdminSiteContent,
} from "../../services/cmsService.js";
import {
  extractErrorMessage,
  formatDateTime,
  getStatusBadgeClasses,
} from "../../utils/formatDate.js";
import { InlineSpinner, PageLoader } from "../../components/common/Loader.jsx";

const TABS = [
  { id: "home", label: "Home & Hero" },
  { id: "about", label: "About Us" },
  { id: "services", label: "Services & Pricing" },
  { id: "blog", label: "Blog / Insights" },
  { id: "jobs", label: "Careers & Jobs" },
  { id: "applications", label: "Job Applications" },
  { id: "enquiries", label: "Contact Enquiries" },
  { id: "clients", label: "Clients & Partners" },
  { id: "testimonials", label: "Testimonials" },
  { id: "faqs", label: "FAQs" },
  { id: "contact", label: "Contact Info" },
  { id: "legal", label: "Privacy & Terms" },
];

const AdminCms = () => {
  const [tab, setTab] = useState("home");
  const [content, setContent] = useState(null);
  const [posts, setPosts] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [newPost, setNewPost] = useState({
    title: "",
    category: "Due Diligence",
    excerpt: "",
    content: "",
    authorName: "PropertyGuard Editorial",
    coverImageUrl: "",
  });

  const [newJob, setNewJob] = useState({
    title: "",
    department: "Engineering",
    location: "Remote",
    type: "Full-time",
    description: "",
    requirements: "",
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [c, p, j, a, e] = await Promise.all([
        getSiteContent(),
        getAdminBlogPosts(),
        getAdminJobs(),
        getAdminApplications(),
        getAdminEnquiries(),
      ]);
      setContent(c);
      setPosts(p || []);
      setJobs(j || []);
      setApplications(a || []);
      setEnquiries(e || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load CMS data."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const saveSection = async (sectionKey) => {
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const updated = await updateAdminSiteContent({
        [sectionKey]: content[sectionKey],
      });
      setContent(updated);
      setMessage(`"${sectionKey}" updated and published to the live website.`);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to save content."));
    } finally {
      setSaving(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await createAdminBlogPost(newPost);
      setNewPost({
        title: "",
        category: "Due Diligence",
        excerpt: "",
        content: "",
        authorName: "PropertyGuard Editorial",
        coverImageUrl: "",
      });
      setPosts(await getAdminBlogPosts());
      setMessage("Blog article published.");
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to create blog post."));
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePost = async (id) => {
    if (!window.confirm("Delete this blog article permanently?")) return;
    await deleteAdminBlogPost(id);
    setPosts((prev) => prev.filter((p) => p._id !== id));
    setMessage("Blog article deleted.");
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await createAdminJob(newJob);
      setNewJob({
        title: "",
        department: "Engineering",
        location: "Remote",
        type: "Full-time",
        description: "",
        requirements: "",
      });
      setJobs(await getAdminJobs());
      setMessage("Job opening published.");
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to create job opening."));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm("Delete this job opening?")) return;
    await deleteAdminJob(id);
    setJobs((prev) => prev.filter((j) => j._id !== id));
    setMessage("Job opening removed.");
  };

  if (loading || !content) return <PageLoader label="Loading Website CMS..." />;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-[#111111]">
          Dynamic Website CMS
        </h2>
        <p className="text-xs text-[#666666]">
          Manage all 10 public website pages, blog posts, job openings,
          applications, and enquiries. Saved changes reflect live immediately.
        </p>
      </div>

      {/* Horizontal Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#E6DFD5] pb-3">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setMessage("");
              setError("");
            }}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === t.id
                ? "border-[#438D93] bg-[#EAF4F4] text-[#438D93]"
                : "border-[#E6DFD5] bg-white text-[#555555] hover:bg-[#FAF7F2]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-xs text-[#DC2626]">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-2.5 text-xs text-[#15803D]">
          {message}
        </div>
      )}

      {/* HOME TAB */}
      {tab === "home" && (
        <div className="space-y-4 rounded-3xl border border-[#E6DFD5] bg-white p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#333333]">
                Hero Badge
              </label>
              <input
                value={content.home?.heroBadge || ""}
                onChange={(e) =>
                  setContent({
                    ...content,
                    home: { ...content.home, heroBadge: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#333333]">
                Hero Image URL (optional)
              </label>
              <input
                value={content.home?.heroImageUrl || ""}
                onChange={(e) =>
                  setContent({
                    ...content,
                    home: { ...content.home, heroImageUrl: e.target.value },
                  })
                }
                placeholder="https://..."
                className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#333333]">
              Hero Headline
            </label>
            <input
              value={content.home?.heroTitle || ""}
              onChange={(e) =>
                setContent({
                  ...content,
                  home: { ...content.home, heroTitle: e.target.value },
                })
              }
              className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#333333]">
              Hero Subtitle
            </label>
            <textarea
              rows={3}
              value={content.home?.heroSubtitle || ""}
              onChange={(e) =>
                setContent({
                  ...content,
                  home: { ...content.home, heroSubtitle: e.target.value },
                })
              }
              className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#333333]">
                Vision Title
              </label>
              <input
                value={content.home?.visionTitle || ""}
                onChange={(e) =>
                  setContent({
                    ...content,
                    home: { ...content.home, visionTitle: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#333333]">
                Vision Description
              </label>
              <input
                value={content.home?.visionText || ""}
                onChange={(e) =>
                  setContent({
                    ...content,
                    home: { ...content.home, visionText: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => saveSection("home")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2A2A2A]"
          >
            {saving ? <InlineSpinner size={14} /> : <Save size={14} />}
            <span>Save Home Page</span>
          </button>
        </div>
      )}

      {/* ABOUT TAB */}
      {tab === "about" && (
        <div className="space-y-4 rounded-3xl border border-[#E6DFD5] bg-white p-5">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#333333]">
              Headline
            </label>
            <input
              value={content.about?.headline || ""}
              onChange={(e) =>
                setContent({
                  ...content,
                  about: { ...content.about, headline: e.target.value },
                })
              }
              className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#333333]">
              Background Story
            </label>
            <textarea
              rows={3}
              value={content.about?.background || ""}
              onChange={(e) =>
                setContent({
                  ...content,
                  about: { ...content.about, background: e.target.value },
                })
              }
              className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#333333]">
                Mission
              </label>
              <textarea
                rows={3}
                value={content.about?.mission || ""}
                onChange={(e) =>
                  setContent({
                    ...content,
                    about: { ...content.about, mission: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#333333]">
                Vision
              </label>
              <textarea
                rows={3}
                value={content.about?.vision || ""}
                onChange={(e) =>
                  setContent({
                    ...content,
                    about: { ...content.about, vision: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
              />
            </div>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveSection("about")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2A2A2A]"
          >
            <Save size={14} />
            <span>Save About Page</span>
          </button>
        </div>
      )}

      {/* SERVICES TAB */}
      {tab === "services" && (
        <div className="space-y-4">
          {(content.services || []).map((svc, idx) => (
            <div
              key={idx}
              className="space-y-3 rounded-3xl border border-[#E6DFD5] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#438D93]">
                  Package #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setContent({
                      ...content,
                      services: content.services.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-xs text-[#DC2626] hover:underline"
                >
                  Remove
                </button>
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                <input
                  value={svc.title}
                  onChange={(e) => {
                    const next = [...content.services];
                    next[idx] = { ...svc, title: e.target.value };
                    setContent({ ...content, services: next });
                  }}
                  placeholder="Title"
                  className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
                />
                <input
                  value={svc.category}
                  onChange={(e) => {
                    const next = [...content.services];
                    next[idx] = { ...svc, category: e.target.value };
                    setContent({ ...content, services: next });
                  }}
                  placeholder="Category"
                  className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
                />
                <input
                  value={svc.priceLabel}
                  onChange={(e) => {
                    const next = [...content.services];
                    next[idx] = { ...svc, priceLabel: e.target.value };
                    setContent({ ...content, services: next });
                  }}
                  placeholder="e.g. ₹499 / 3 credits"
                  className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
                />
              </div>
              <textarea
                rows={2}
                value={svc.description}
                onChange={(e) => {
                  const next = [...content.services];
                  next[idx] = { ...svc, description: e.target.value };
                  setContent({ ...content, services: next });
                }}
                placeholder="Description"
                className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
              />
            </div>
          ))}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                setContent({
                  ...content,
                  services: [
                    ...(content.services || []),
                    {
                      title: "New Service Package",
                      category: "General",
                      description: "Describe this offering.",
                      priceLabel: "Custom Quote",
                      features: ["Feature 1"],
                      planId: "",
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-xl border border-[#D8D0C5] bg-white px-3 py-2 text-xs font-medium text-[#333333]"
            >
              <Plus size={14} /> Add Package
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => saveSection("services")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white"
            >
              <Save size={14} /> Save Services
            </button>
          </div>
        </div>
      )}

      {/* BLOG TAB */}
      {tab === "blog" && (
        <div className="space-y-5">
          <form
            onSubmit={handleCreatePost}
            className="space-y-3 rounded-3xl border border-[#E6DFD5] bg-white p-5"
          >
            <h3 className="text-sm font-semibold text-[#111111]">
              Publish New Article
            </h3>
            <div className="grid gap-3 md:grid-cols-2">
              <input
                required
                value={newPost.title}
                onChange={(e) =>
                  setNewPost({ ...newPost, title: e.target.value })
                }
                placeholder="Article Title *"
                className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
              />
              <input
                value={newPost.category}
                onChange={(e) =>
                  setNewPost({ ...newPost, category: e.target.value })
                }
                placeholder="Category"
                className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
              />
            </div>
            <input
              required
              value={newPost.excerpt}
              onChange={(e) =>
                setNewPost({ ...newPost, excerpt: e.target.value })
              }
              placeholder="Short summary / excerpt *"
              className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
            />
            <textarea
              required
              rows={4}
              value={newPost.content}
              onChange={(e) =>
                setNewPost({ ...newPost, content: e.target.value })
              }
              placeholder="Full article content *"
              className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus size={14} /> Publish Article
            </button>
          </form>

          <div className="space-y-2">
            {posts.map((post) => (
              <div
                key={post._id}
                className="flex items-center justify-between rounded-3xl border border-[#E6DFD5] bg-white px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-[#111111]">
                    {post.title}
                  </p>
                  <p className="text-xs text-[#666666]">
                    {post.category} • {formatDateTime(post.publishedAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeletePost(post._id)}
                  className="rounded p-1.5 text-[#DC2626] hover:bg-[#FEF2F2]"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CAREERS & JOBS TAB */}
      {tab === "jobs" && (
        <div className="space-y-5">
          <form
            onSubmit={handleCreateJob}
            className="space-y-3 rounded-3xl border border-[#E6DFD5] bg-white p-5"
          >
            <h3 className="text-sm font-semibold text-[#111111]">
              Post New Job / Internship
            </h3>
            <div className="grid gap-3 md:grid-cols-3">
              <input
                required
                value={newJob.title}
                onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                placeholder="Role Title *"
                className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
              />
              <input
                value={newJob.department}
                onChange={(e) =>
                  setNewJob({ ...newJob, department: e.target.value })
                }
                placeholder="Department"
                className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
              />
              <select
                value={newJob.type}
                onChange={(e) => setNewJob({ ...newJob, type: e.target.value })}
                className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
              >
                <option>Full-time</option>
                <option>Internship</option>
                <option>Part-time</option>
                <option>Contract</option>
              </select>
            </div>
            <input
              value={newJob.location}
              onChange={(e) =>
                setNewJob({ ...newJob, location: e.target.value })
              }
              placeholder="Location"
              className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
            />
            <textarea
              required
              rows={2}
              value={newJob.description}
              onChange={(e) =>
                setNewJob({ ...newJob, description: e.target.value })
              }
              placeholder="Role Description *"
              className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              value={newJob.requirements}
              onChange={(e) =>
                setNewJob({ ...newJob, requirements: e.target.value })
              }
              placeholder="Requirements (one per line)"
              className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus size={14} /> Post Opening
            </button>
          </form>

          <div className="space-y-2">
            {jobs.map((job) => (
              <div
                key={job._id}
                className="flex items-center justify-between rounded-3xl border border-[#E6DFD5] bg-white px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-[#111111]">
                    {job.title}
                  </p>
                  <p className="text-xs text-[#666666]">
                    {job.department} • {job.type} • {job.location}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteJob(job._id)}
                  className="rounded p-1.5 text-[#DC2626] hover:bg-[#FEF2F2]"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* JOB APPLICATIONS TAB */}
      {tab === "applications" && (
        <div className="space-y-3">
          {applications.length === 0 ? (
            <p className="rounded-3xl border border-[#E6DFD5] bg-white py-8 text-center text-xs text-[#666666]">
              No job applications submitted yet.
            </p>
          ) : (
            applications.map((app) => (
              <div
                key={app._id}
                className="flex flex-col justify-between gap-3 rounded-3xl border border-[#E6DFD5] bg-white p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-[#111111]">
                    {app.name}{" "}
                    <span className="text-xs font-normal text-[#666666]">
                      → {app.jobTitle}
                    </span>
                  </p>
                  <p className="text-xs text-[#555555]">
                    {app.email} {app.phone ? `• ${app.phone}` : ""}
                  </p>
                  {app.resumeUrl && (
                    <a
                      href={app.resumeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-medium text-[#438D93] hover:underline"
                    >
                      View Resume / Profile →
                    </a>
                  )}
                </div>
                <select
                  value={app.status}
                  onChange={async (e) => {
                    const updated = await updateAdminApplicationStatus(
                      app._id,
                      e.target.value
                    );
                    setApplications((prev) =>
                      prev.map((x) => (x._id === app._id ? updated : x))
                    );
                  }}
                  className={`rounded border px-2.5 py-1 text-xs font-medium ${getStatusBadgeClasses(
                    app.status === "SHORTLISTED" ? "COMPLETED" : app.status
                  )}`}
                >
                  <option value="NEW">NEW</option>
                  <option value="REVIEWED">REVIEWED</option>
                  <option value="SHORTLISTED">SHORTLISTED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {/* CONTACT ENQUIRIES TAB */}
      {tab === "enquiries" && (
        <div className="space-y-3">
          {enquiries.length === 0 ? (
            <p className="rounded-3xl border border-[#E6DFD5] bg-white py-8 text-center text-xs text-[#666666]">
              No contact enquiries received yet.
            </p>
          ) : (
            enquiries.map((enq) => (
              <div
                key={enq._id}
                className="rounded-3xl border border-[#E6DFD5] bg-white p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#111111]">
                      {enq.subject}
                    </p>
                    <p className="text-xs text-[#666666]">
                      {enq.name} ({enq.email}) • {formatDateTime(enq.createdAt)}
                    </p>
                  </div>
                  <select
                    value={enq.status}
                    onChange={async (e) => {
                      const updated = await updateAdminEnquiryStatus(
                        enq._id,
                        e.target.value
                      );
                      setEnquiries((prev) =>
                        prev.map((x) => (x._id === enq._id ? updated : x))
                      );
                    }}
                    className={`rounded border px-2.5 py-1 text-xs font-medium ${getStatusBadgeClasses(
                      enq.status === "RESOLVED" ? "COMPLETED" : enq.status
                    )}`}
                  >
                    <option value="NEW">NEW</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                </div>
                <p className="mt-2 text-xs text-[#333333]">{enq.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* CLIENTS TAB */}
      {tab === "clients" && (
        <div className="space-y-4">
          {(content.clients || []).map((c, idx) => (
            <div
              key={idx}
              className="grid gap-3 rounded-3xl border border-[#E6DFD5] bg-white p-4 md:grid-cols-4"
            >
              <input
                value={c.name}
                onChange={(e) => {
                  const next = [...content.clients];
                  next[idx] = { ...c, name: e.target.value };
                  setContent({ ...content, clients: next });
                }}
                placeholder="Partner / Client Name"
                className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
              />
              <input
                value={c.type}
                onChange={(e) => {
                  const next = [...content.clients];
                  next[idx] = { ...c, type: e.target.value };
                  setContent({ ...content, clients: next });
                }}
                placeholder="Type (e.g. Partner)"
                className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
              />
              <input
                value={c.description}
                onChange={(e) => {
                  const next = [...content.clients];
                  next[idx] = { ...c, description: e.target.value };
                  setContent({ ...content, clients: next });
                }}
                placeholder="Short description"
                className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  setContent({
                    ...content,
                    clients: content.clients.filter((_, i) => i !== idx),
                  })
                }
                className="text-xs font-medium text-[#DC2626]"
              >
                Remove
              </button>
            </div>
          ))}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                setContent({
                  ...content,
                  clients: [
                    ...(content.clients || []),
                    { name: "New Partner", type: "Partner", description: "", logoUrl: "" },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-xl border border-[#D8D0C5] bg-white px-3 py-2 text-xs"
            >
              <Plus size={14} /> Add Client / Partner
            </button>
            <button
              type="button"
              onClick={() => saveSection("clients")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white"
            >
              <Save size={14} /> Save Clients
            </button>
          </div>
        </div>
      )}

      {/* TESTIMONIALS TAB */}
      {tab === "testimonials" && (
        <div className="space-y-4">
          {(content.testimonials || []).map((t, idx) => (
            <div
              key={idx}
              className="space-y-2 rounded-3xl border border-[#E6DFD5] bg-white p-4"
            >
              <div className="grid gap-3 md:grid-cols-4">
                <input
                  value={t.name}
                  onChange={(e) => {
                    const next = [...content.testimonials];
                    next[idx] = { ...t, name: e.target.value };
                    setContent({ ...content, testimonials: next });
                  }}
                  placeholder="Customer Name"
                  className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
                />
                <input
                  value={t.role}
                  onChange={(e) => {
                    const next = [...content.testimonials];
                    next[idx] = { ...t, role: e.target.value };
                    setContent({ ...content, testimonials: next });
                  }}
                  placeholder="Role"
                  className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
                />
                <input
                  value={t.company}
                  onChange={(e) => {
                    const next = [...content.testimonials];
                    next[idx] = { ...t, company: e.target.value };
                    setContent({ ...content, testimonials: next });
                  }}
                  placeholder="City / Company"
                  className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={t.rating}
                  onChange={(e) => {
                    const next = [...content.testimonials];
                    next[idx] = { ...t, rating: Number(e.target.value) };
                    setContent({ ...content, testimonials: next });
                  }}
                  className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
                />
              </div>
              <textarea
                rows={2}
                value={t.quote}
                onChange={(e) => {
                  const next = [...content.testimonials];
                  next[idx] = { ...t, quote: e.target.value };
                  setContent({ ...content, testimonials: next });
                }}
                placeholder="Quote"
                className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
              />
            </div>
          ))}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                setContent({
                  ...content,
                  testimonials: [
                    ...(content.testimonials || []),
                    { name: "New Reviewer", role: "Buyer", company: "India", rating: 5, quote: "" },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-xl border border-[#D8D0C5] bg-white px-3 py-2 text-xs"
            >
              <Plus size={14} /> Add Review
            </button>
            <button
              type="button"
              onClick={() => saveSection("testimonials")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white"
            >
              <Save size={14} /> Save Testimonials
            </button>
          </div>
        </div>
      )}

      {/* FAQS TAB */}
      {tab === "faqs" && (
        <div className="space-y-4">
          {(content.faqs || []).map((f, idx) => (
            <div
              key={idx}
              className="space-y-2 rounded-3xl border border-[#E6DFD5] bg-white p-4"
            >
              <div className="grid gap-3 md:grid-cols-3">
                <input
                  value={f.category}
                  onChange={(e) => {
                    const next = [...content.faqs];
                    next[idx] = { ...f, category: e.target.value };
                    setContent({ ...content, faqs: next });
                  }}
                  placeholder="Category"
                  className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
                />
                <input
                  value={f.question}
                  onChange={(e) => {
                    const next = [...content.faqs];
                    next[idx] = { ...f, question: e.target.value };
                    setContent({ ...content, faqs: next });
                  }}
                  placeholder="Question"
                  className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs md:col-span-2"
                />
              </div>
              <textarea
                rows={2}
                value={f.answer}
                onChange={(e) => {
                  const next = [...content.faqs];
                  next[idx] = { ...f, answer: e.target.value };
                  setContent({ ...content, faqs: next });
                }}
                placeholder="Answer"
                className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
              />
            </div>
          ))}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                setContent({
                  ...content,
                  faqs: [
                    ...(content.faqs || []),
                    { category: "General", question: "", answer: "" },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-xl border border-[#D8D0C5] bg-white px-3 py-2 text-xs"
            >
              <Plus size={14} /> Add FAQ
            </button>
            <button
              type="button"
              onClick={() => saveSection("faqs")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white"
            >
              <Save size={14} /> Save FAQs
            </button>
          </div>
        </div>
      )}

      {/* CONTACT INFO TAB */}
      {tab === "contact" && (
        <div className="space-y-4 rounded-3xl border border-[#E6DFD5] bg-white p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <input
              value={content.contact?.email || ""}
              onChange={(e) =>
                setContent({
                  ...content,
                  contact: { ...content.contact, email: e.target.value },
                })
              }
              placeholder="Support Email"
              className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
            />
            <input
              value={content.contact?.phone || ""}
              onChange={(e) =>
                setContent({
                  ...content,
                  contact: { ...content.contact, phone: e.target.value },
                })
              }
              placeholder="Phone Number"
              className="rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
            />
          </div>
          <input
            value={content.contact?.address || ""}
            onChange={(e) =>
              setContent({
                ...content,
                contact: { ...content.contact, address: e.target.value },
              })
            }
            placeholder="Business Address"
            className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
          />
          <input
            value={content.contact?.supportHours || ""}
            onChange={(e) =>
              setContent({
                ...content,
                contact: { ...content.contact, supportHours: e.target.value },
              })
            }
            placeholder="Support Hours"
            className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
          />
          <button
            type="button"
            onClick={() => saveSection("contact")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white"
          >
            <Save size={14} /> Save Contact Info
          </button>
        </div>
      )}

      {/* LEGAL TAB */}
      {tab === "legal" && (
        <div className="space-y-4 rounded-3xl border border-[#E6DFD5] bg-white p-5">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#333333]">
              Privacy Policy
            </label>
            <textarea
              rows={6}
              value={content.legal?.privacyPolicy || ""}
              onChange={(e) =>
                setContent({
                  ...content,
                  legal: { ...content.legal, privacyPolicy: e.target.value },
                })
              }
              className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#333333]">
              Terms of Service
            </label>
            <textarea
              rows={6}
              value={content.legal?.termsOfService || ""}
              onChange={(e) =>
                setContent({
                  ...content,
                  legal: { ...content.legal, termsOfService: e.target.value },
                })
              }
              className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs"
            />
          </div>
          <button
            type="button"
            onClick={() => saveSection("legal")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white"
          >
            <Save size={14} /> Save Legal Pages
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminCms;
