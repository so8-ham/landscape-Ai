import { useEffect, useState } from "react";
import { Briefcase, CheckCircle2, MapPin, X } from "lucide-react";
import SiteLayout from "../components/site/SiteLayout.jsx";
import { getJobOpenings, submitJobApplication } from "../services/cmsService.js";
import { extractErrorMessage } from "../utils/formatDate.js";
import { InlineSpinner, PageLoader } from "../components/common/Loader.jsx";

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
      .then((data) => setJobs(data || []))
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, []);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!activeJob) return;
    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      await submitJobApplication(activeJob._id, form);
      setSuccess(`Application submitted for ${activeJob.title}.`);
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
      <section className="bg-[#0B1E3B] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#99F6E4]">
            Careers & Internships
          </p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Build the Future of Indian Property Due Diligence
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#CBD5E1]">
            Explore open engineering, legal research, and operations roles. Apply
            directly online in under two minutes.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {success && (
          <div className="mb-6 flex items-center gap-2 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-xs font-medium text-[#15803D]">
            <CheckCircle2 size={16} />
            <span>{success}</span>
          </div>
        )}

        {loading ? (
          <PageLoader label="Loading open roles..." />
        ) : jobs.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-12 text-center text-sm text-[#64748B]">
            No active openings right now. Check back soon or reach out via our
            Contact page.
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job) => (
              <div
                key={job._id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-6 md:flex-row md:items-start"
              >
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E3A8A]">
                      {job.department}
                    </span>
                    <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-[11px] font-medium text-[#475569]">
                      {job.type}
                    </span>
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-[#0B1E3B]">
                    {job.title}
                  </h2>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#64748B]">
                    <MapPin size={13} />
                    {job.location}
                  </p>
                  <p className="mt-3 text-sm text-[#475569]">{job.description}</p>
                  {(job.requirements || []).length > 0 && (
                    <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-[#475569]">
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
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#0F766E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#115E59]"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E3B]/60 p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#E2E8F0] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#0B1E3B]">
                  Apply: {activeJob.title}
                </h3>
                <p className="text-xs text-[#64748B]">
                  {activeJob.department} • {activeJob.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveJob(null)}
                className="rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X size={18} />
              </button>
            </div>

            {error && (
              <div className="mt-3 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#DC2626]">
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
                  className="min-h-[40px] rounded-md border border-[#D1D5DB] px-3 text-xs focus:border-[#0F766E] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="min-h-[40px] rounded-md border border-[#D1D5DB] px-3 text-xs focus:border-[#0F766E] focus:outline-none"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Phone Number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="min-h-[40px] rounded-md border border-[#D1D5DB] px-3 text-xs focus:border-[#0F766E] focus:outline-none"
                />
                <input
                  type="url"
                  placeholder="Resume / LinkedIn URL"
                  value={form.resumeUrl}
                  onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
                  className="min-h-[40px] rounded-md border border-[#D1D5DB] px-3 text-xs focus:border-[#0F766E] focus:outline-none"
                />
              </div>
              <textarea
                rows={4}
                placeholder="Brief cover note / why you'd like to join"
                value={form.coverLetter}
                onChange={(e) =>
                  setForm({ ...form, coverLetter: e.target.value })
                }
                className="w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-xs focus:border-[#0F766E] focus:outline-none"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveJob(null)}
                  className="rounded-md border border-[#D1D5DB] px-4 py-2 text-xs font-medium text-[#334155]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0F766E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#115E59] disabled:opacity-60"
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
