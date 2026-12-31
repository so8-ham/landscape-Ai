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
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
            Contact Us
          </p>
          <h1 className="mt-3 text-3xl font-bold text-[#111111] sm:text-5xl">
            Let&apos;s talk about{" "}
            <span className="text-[#438D93]">your needs.</span>
          </h1>
          <p className="mt-4 text-base text-[#525252]">
            {contact.bannerNote ||
              "Reach out for enterprise demos, partnership inquiries, or platform support."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6">
              <Mail size={18} className="text-[#438D93]" />
              <h2 className="mt-2 text-sm font-bold text-[#111111]">
                Email Support
              </h2>
              <p className="mt-1 text-sm text-[#555555]">
                {contact.email || "support@propertyguard.ai"}
              </p>
            </div>
            <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6">
              <Phone size={18} className="text-[#438D93]" />
              <h2 className="mt-2 text-sm font-bold text-[#111111]">Phone</h2>
              <p className="mt-1 text-sm text-[#555555]">
                {contact.phone || "+91 90000 00000"}
              </p>
            </div>
            <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6">
              <MapPin size={18} className="text-[#438D93]" />
              <h2 className="mt-2 text-sm font-bold text-[#111111]">
                Office Address
              </h2>
              <p className="mt-1 text-sm text-[#555555]">
                {contact.address ||
                  "Sector V, Salt Lake, Kolkata, West Bengal 700091, India"}
              </p>
            </div>
            <div className="rounded-3xl border border-[#E6DFD5] bg-white p-6">
              <Clock size={18} className="text-[#438D93]" />
              <h2 className="mt-2 text-sm font-bold text-[#111111]">
                Support Hours
              </h2>
              <p className="mt-1 text-sm text-[#555555]">
                {contact.supportHours || "Mon – Sat, 9:30 AM – 6:30 PM IST"}
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-[#E6DFD5] bg-white p-7 sm:p-9 lg:col-span-7">
            <h2 className="text-xl font-bold text-[#111111]">
              Send an Enquiry
            </h2>
            <p className="mt-1 text-xs text-[#666666]">
              Every message goes straight to our Admin Console team for prompt
              follow-up.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-xs text-[#DC2626]">
                {error}
              </div>
            )}

            {success && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-2.5 text-xs text-[#15803D]">
                <CheckCircle2 size={15} />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="min-h-[44px] w-full rounded-xl border border-[#D8D0C5] px-4 text-sm focus:border-[#438D93] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="min-h-[44px] w-full rounded-xl border border-[#D8D0C5] px-4 text-sm focus:border-[#438D93] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Phone Number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="min-h-[44px] w-full rounded-xl border border-[#D8D0C5] px-4 text-sm focus:border-[#438D93] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Subject *"
                  value={form.subject}
                  onChange={(e) =>
                    setForm({ ...form, subject: e.target.value })
                  }
                  className="min-h-[44px] w-full rounded-xl border border-[#D8D0C5] px-4 text-sm focus:border-[#438D93] focus:outline-none"
                />
              </div>

              <textarea
                rows={5}
                required
                placeholder="How can we help you? *"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full rounded-xl border border-[#D8D0C5] px-4 py-3 text-sm focus:border-[#438D93] focus:outline-none"
              />

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#111111] px-8 text-sm font-medium text-white hover:bg-[#2A2A2A] disabled:opacity-60"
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
