import { useEffect, useState } from "react";
import { Briefcase, CheckCircle2, MapPin, X } from "lucide-react";
import SiteLayout from "../components/site/SiteLayout.jsx";
import { getJobOpenings, submitJobApplication } from "../services/cmsService.js";
import { extractErrorMessage } from "../utils/formatDate.js";
import { InlineSpinner } from "../components/common/Loader.jsx";

const FALLBACK_JOBS = [
  {
    _id: "sample-eng",
    title: "Full-Stack MERN Engineer",
    department: "Engineering",
    location: "Remote / Kolkata",
    type: "Full-time",
    description:
      "Build reliable document-processing pipelines, secure REST APIs, and responsive legal-tech interfaces.",
    requirements: [
      "Strong hands-on experience with React, Node.js, Express, and MongoDB",
      "Familiarity with JWT authentication, Cloudinary, and REST security",
      "Clean eye for responsive UI/UX design",
    ],
  },
  {
    _id: "sample-legal",
    title: "Legal Research Intern (Property Law)",
    department: "Legal Research",
    location: "Remote",
    type: "Internship",
    description:
      "Research state-specific Indian land records (Khata, Khasra, Khatian, Mutation) and refine due diligence checklists.",
    requirements: [
      "Currently pursuing LLB / LLM or equivalent legal studies",
      "Interest in real-estate documentation and legal-tech",
      "Strong written communication skills",
    ],
  },
  {
    _id: "sample-mobile",
    title: "React Native Mobile Developer",
    department: "Mobile",
    location: "Remote",
    type: "Full-time",
    description:
      "Maintain and expand our Expo TypeScript mobile application, document uploads, and OTA release workflow.",
    requirements: [
      "Experience with React Native, Expo Router, and TypeScript",
      "Familiarity with REST APIs, secure storage, and file uploads",
    ],
  },
];

const Careers = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeJob, setActiveJob] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    resumeUrl: "",
    coverLetter: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    getJobOpenings()
      .then((data) => setJobs(data?.length > 0 ? data : FALLBACK_JOBS))
      .catch(() => setJobs(FALLBACK_JOBS))
      .finally(() => setLoading(false));
  }, []);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!activeJob) return;
    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      if (String(activeJob._id).startsWith("sample-")) {
        setSuccess(
          `Application noted for ${activeJob.title}. Deploy backend CMS to persist applications in MongoDB.`
        );
      } else {
        await submitJobApplication(activeJob._id, form);
        setSuccess(`Application submitted for ${activeJob.title}.`);
      }
      setForm({ name: "", email: "", phone: "", resumeUrl: "", coverLetter: "" });
      setActiveJob(null);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to submit application."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SiteLayout>
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
            Careers & Internships
          </p>
          <h1 className="mt-3 text-3xl font-bold text-[#111111] sm:text-5xl">
            Build trusted tech,{" "}
            <span className="text-[#438D93]">with our team.</span>
          </h1>
          <p className="mt-4 text-base text-[#525252]">
            Explore current engineering, mobile, and legal research openings.
            Apply directly online in under two minutes.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        {success && (
          <div className="mb-6 flex items-center gap-2 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] px-5 py-3 text-xs font-medium text-[#15803D]">
            <CheckCircle2 size={16} />
            <span>{success}</span>
          </div>
        )}

        {loading ? (
          <div className="rounded-3xl border border-[#E6DFD5] bg-white p-10 text-center text-sm text-[#666666]">
            Loading open positions...
          </div>
        ) : (
          <div className="space-y-5">
            {jobs.map((job) => (
              <div
                key={job._id}
                className="flex flex-col justify-between gap-5 rounded-3xl border border-[#E6DFD5] bg-white p-7 md:flex-row md:items-start"
              >
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#EAF4F4] px-3 py-1 text-[11px] font-semibold text-[#438D93]">
                      {job.department}
                    </span>
                    <span className="rounded-full border border-[#E6DFD5] bg-[#FAF7F2] px-3 py-1 text-[11px] font-medium text-[#444444]">
                      {job.type}
                    </span>
                  </div>
                  <h2 className="mt-3 text-xl font-bold text-[#111111]">
                    {job.title}
                  </h2>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#666666]">
                    <MapPin size={13} />
                    {job.location}
                  </p>
                  <p className="mt-3 text-sm text-[#555555]">
                    {job.description}
                  </p>
                  {(job.requirements || []).length > 0 && (
                    <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-[#555555]">
                      {job.requirements.map((req) => (
                        <li key={req}>{req}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveJob(job);
                    setError("");
                  }}
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#111111] px-6 text-xs font-medium text-white hover:bg-[#2A2A2A]"
                >
                  <Briefcase size={14} />
                  <span>Apply Now</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {activeJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-3xl border border-[#E6DFD5] bg-white p-7">
            <div className="flex items-center justify-between border-b border-[#F0EAE2] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#111111]">
                  Apply: {activeJob.title}
                </h3>
                <p className="text-xs text-[#666666]">
                  {activeJob.department} • {activeJob.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveJob(null)}
                className="rounded-full p-1.5 text-[#666666] hover:bg-[#FAF7F2]"
              >
                <X size={18} />
              </button>
            </div>

            {error && (
              <div className="mt-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#DC2626]">
                {error}
              </div>
            )}

            <form onSubmit={handleApply} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="min-h-[42px] rounded-xl border border-[#D8D0C5] px-3 text-xs focus:border-[#438D93] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="min-h-[42px] rounded-xl border border-[#D8D0C5] px-3 text-xs focus:border-[#438D93] focus:outline-none"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Phone Number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="min-h-[42px] rounded-xl border border-[#D8D0C5] px-3 text-xs focus:border-[#438D93] focus:outline-none"
                />
                <input
                  type="url"
                  placeholder="Resume / LinkedIn URL"
                  value={form.resumeUrl}
                  onChange={(e) =>
                    setForm({ ...form, resumeUrl: e.target.value })
                  }
                  className="min-h-[42px] rounded-xl border border-[#D8D0C5] px-3 text-xs focus:border-[#438D93] focus:outline-none"
                />
              </div>
              <textarea
                rows={4}
                placeholder="Brief cover note / why you'd like to join"
                value={form.coverLetter}
                onChange={(e) =>
                  setForm({ ...form, coverLetter: e.target.value })
                }
                className="w-full rounded-xl border border-[#D8D0C5] px-3 py-2 text-xs focus:border-[#438D93] focus:outline-none"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveJob(null)}
                  className="rounded-full border border-[#D8D0C5] px-5 py-2 text-xs font-medium text-[#333333]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-6 py-2 text-xs font-medium text-white hover:bg-[#2A2A2A] disabled:opacity-60"
                >
                  {submitting && <InlineSpinner size={14} />}
                  <span>Submit Application</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </SiteLayout>
  );
};

export default Careers;
