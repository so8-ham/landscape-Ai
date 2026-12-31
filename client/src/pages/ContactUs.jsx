import { useState } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import SiteLayout, { useSiteContent } from "../components/site/SiteLayout.jsx";
import { submitContactEnquiry } from "../services/cmsService.js";
import { extractErrorMessage } from "../utils/formatDate.js";
import { InlineSpinner } from "../components/common/Loader.jsx";

const ContactUs = () => {
  const { content } = useSiteContent();
  const contact = content?.contact || {};

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      const res = await submitContactEnquiry(form);
      setSuccess(res.message || "Your enquiry has been sent.");
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to send your enquiry."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SiteLayout content={content}>
      <section className="bg-[#0B1E3B] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#99F6E4]">
            Contact Us
          </p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Get in Touch with PropertyGuard AI
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#CBD5E1]">
            {contact.bannerNote ||
              "Reach out for enterprise demos, partnership inquiries, or platform support."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Details */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <Mail size={18} className="text-[#0F766E]" />
              <h2 className="mt-2 text-sm font-bold text-[#0B1E3B]">Email Support</h2>
              <p className="mt-1 text-sm text-[#475569]">
                {contact.email || "support@propertyguard.ai"}
              </p>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <Phone size={18} className="text-[#0F766E]" />
              <h2 className="mt-2 text-sm font-bold text-[#0B1E3B]">Phone</h2>
              <p className="mt-1 text-sm text-[#475569]">
                {contact.phone || "+91 90000 00000"}
              </p>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <MapPin size={18} className="text-[#0F766E]" />
              <h2 className="mt-2 text-sm font-bold text-[#0B1E3B]">Office Address</h2>
              <p className="mt-1 text-sm text-[#475569]">
                {contact.address ||
                  "Sector V, Salt Lake, Kolkata, West Bengal 700091, India"}
              </p>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <Clock size={18} className="text-[#0F766E]" />
              <h2 className="mt-2 text-sm font-bold text-[#0B1E3B]">Support Hours</h2>
              <p className="mt-1 text-sm text-[#475569]">
                {contact.supportHours || "Mon – Sat, 9:30 AM – 6:30 PM IST"}
              </p>
            </div>
          </div>

          {/* Enquiry Form */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 lg:col-span-7">
            <h2 className="text-lg font-bold text-[#0B1E3B]">Send an Enquiry</h2>
            <p className="mt-1 text-xs text-[#64748B]">
              Our team reviews every submission inside the Admin Console and
              responds within one business day.
            </p>

            {error && (
              <div className="mt-4 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#DC2626]">
                {error}
              </div>
            )}

            {success && (
              <div className="mt-4 flex items-center gap-2 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2.5 text-xs text-[#15803D]">
                <CheckCircle2 size={15} />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#334155]">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="min-h-[42px] w-full rounded-md border border-[#D1D5DB] px-3 text-sm focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#334155]">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="min-h-[42px] w-full rounded-md border border-[#D1D5DB] px-3 text-sm focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#334155]">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="min-h-[42px] w-full rounded-md border border-[#D1D5DB] px-3 text-sm focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#334155]">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) =>
                      setForm({ ...form, subject: e.target.value })
                    }
                    className="min-h-[42px] w-full rounded-md border border-[#D1D5DB] px-3 text-sm focus:border-[#0F766E] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#334155]">
                  Message *
                </label>
                <textarea
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full rounded-md border border-[#D1D5DB] px-3 py-2 text-sm focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#0F766E] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59] disabled:opacity-60"
              >
                {submitting ? <InlineSpinner size={16} /> : <Send size={15} />}
                <span>{submitting ? "Sending..." : "Submit Enquiry"}</span>
              </button>
            </form>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
};

export default ContactUs;
