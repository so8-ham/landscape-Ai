import { Award, CheckCircle2, Compass, ShieldCheck, Target } from "lucide-react";
import { Link } from "react-router-dom";
import SiteLayout, { useSiteContent } from "../components/site/SiteLayout.jsx";

const DEFAULT_ABOUT = {
  headline: "Bringing clarity and trust to Indian property due diligence.",
  background:
    "PropertyGuard AI was created to remove uncertainty from one of life's biggest financial decisions: buying or investing in real estate. Across India, critical ownership records—Sale Deeds, Encumbrance Certificates, Mutation records, and Khata/Khasra extracts—often live in fragmented PDFs and scans with inconsistent formats. Our platform organizes every document, runs OCR and structured extraction, and delivers clear, evidence-backed risk briefs before you commit capital.",
  mission:
    "Make preliminary property document verification fast, objective, and accessible to everyday buyers, real-estate consultants, and legal teams across every Indian state.",
  vision:
    "Become India's most trusted pre-transaction property intelligence platform—bridging raw paperwork and independent legal review.",
  achievements: [
    { title: "Document Formats Supported", value: "12+ Types" },
    { title: "Cross-Check Coverage", value: "28+ States" },
    { title: "Cloud Security Standard", value: "Private Signed" },
  ],
  journey: [
    {
      year: "2025",
      title: "Research & Legal Mapping",
      description:
        "Analyzed recurring title and encumbrance mismatches across Sale Deeds, ECs, and revenue records in multiple Indian states.",
    },
    {
      year: "2026",
      title: "Web Platform & Admin Console",
      description:
        "Launched full-stack OCR extraction, deterministic cross-document checks, explainable risk scoring, PDF reports, and admin monitoring.",
    },
    {
      year: "2026",
      title: "Mobile App, Payments & CMS",
      description:
        "Expanded with an Expo React Native mobile app, Razorpay billing integration, OTP security, backups, and a dynamic Website CMS.",
    },
  ],
  team: [
    {
      name: "Soham Mandal",
      role: "Founder & Lead Full-Stack Engineer",
      bio: "Architects the PropertyGuard AI backend, OCR/AI document pipeline, web interface, and React Native mobile experience.",
    },
    {
      name: "Legal Research Desk",
      role: "Property Documentation Advisory",
      bio: "Maintains state-specific land-record schemas, due diligence checklists, and transparent risk-review definitions.",
    },
    {
      name: "Platform Operations",
      role: "Security & Reliability",
      bio: "Oversees private cloud storage, automated database backups, system monitoring, and customer support.",
    },
  ],
};

const AboutUs = () => {
  const { content } = useSiteContent();
  const about = { ...DEFAULT_ABOUT, ...(content?.about || {}) };
  const achievements =
    about.achievements?.length > 0
      ? about.achievements
      : DEFAULT_ABOUT.achievements;
  const journey =
    about.journey?.length > 0 ? about.journey : DEFAULT_ABOUT.journey;
  const team = about.team?.length > 0 ? about.team : DEFAULT_ABOUT.team;

  return (
    <SiteLayout content={content}>
      {/* Editorial Header */}
      <section className="mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
            About Us
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-tight text-[#111111] sm:text-5xl">
            {about.headline}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#525252]">
            {about.background}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 pb-20 sm:px-6 lg:px-8">
        {/* Our Goal, Mission & Vision */}
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-[#E6DFD5] bg-white p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF4F4] text-[#438D93]">
              <Target size={20} />
            </span>
            <h2 className="mt-4 text-lg font-bold text-[#111111]">Our Goal</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#555555]">
              Reduce costly real-estate surprises by helping users spot owner
              mismatches, area discrepancies, and missing encumbrance records
              early in the process.
            </p>
          </div>
          <div className="rounded-3xl border border-[#E6DFD5] bg-white p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF4F4] text-[#438D93]">
              <CheckCircle2 size={20} />
            </span>
            <h2 className="mt-4 text-lg font-bold text-[#111111]">
              Our Mission
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#555555]">
              {about.mission}
            </p>
          </div>
          <div className="rounded-3xl border border-[#E6DFD5] bg-white p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF4F4] text-[#438D93]">
              <Compass size={20} />
            </span>
            <h2 className="mt-4 text-lg font-bold text-[#111111]">
              Our Vision
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#555555]">
              {about.vision}
            </p>
          </div>
        </div>

        {/* Achievements */}
        <div className="grid gap-5 sm:grid-cols-3">
          {achievements.map((item) => (
            <div
              key={item.title}
              className="rounded-3xl border border-[#E6DFD5] bg-white p-7 text-center"
            >
              <Award size={20} className="mx-auto text-[#438D93]" />
              <p className="mt-2 text-3xl font-bold text-[#111111] tabular-nums">
                {item.value}
              </p>
              <p className="mt-1 text-xs font-medium text-[#666666]">
                {item.title}
              </p>
            </div>
          ))}
        </div>

        {/* Journey */}
        <section>
          <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
            Milestones
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[#111111] sm:text-3xl">
            Our Journey
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {journey.map((step) => (
              <div
                key={step.title}
                className="rounded-3xl border border-[#E6DFD5] bg-white p-7"
              >
                <span className="font-mono-id rounded-full bg-[#EAF4F4] px-3 py-1 text-xs font-bold text-[#438D93]">
                  {step.year}
                </span>
                <h3 className="mt-4 text-base font-bold text-[#111111]">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#555555]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Team */}
        <section>
          <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
            People Behind the Platform
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[#111111] sm:text-3xl">
            Leadership & Team
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {team.map((member) => (
              <div
                key={member.name}
                className="rounded-3xl border border-[#E6DFD5] bg-white p-7"
              >
                <div className="flex items-center gap-3.5">
                  {member.avatarUrl ? (
                    <img
                      src={member.avatarUrl}
                      alt={member.name}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#111111] text-white">
                      <ShieldCheck size={20} />
                    </span>
                  )}
                  <div>
                    <h3 className="text-sm font-bold text-[#111111]">
                      {member.name}
                    </h3>
                    <p className="text-xs font-medium text-[#438D93]">
                      {member.role}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-xs leading-relaxed text-[#555555]">
                  {member.bio}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <div className="flex flex-col items-center justify-between gap-4 rounded-3xl bg-[#111111] p-8 text-white sm:flex-row sm:p-10">
          <div>
            <h2 className="text-xl font-bold">
              Want to collaborate or learn more?
            </h2>
            <p className="mt-1 text-xs text-[#CCCCCC]">
              Reach out for partnerships, product walkthroughs, or open roles.
            </p>
          </div>
          <div className="flex gap-2.5">
            <Link
              to="/careers"
              className="rounded-full border border-white/30 px-5 py-2.5 text-xs font-medium text-white hover:bg-white/10"
            >
              View Careers
            </Link>
            <Link
              to="/contact"
              className="rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#111111] hover:bg-[#F3F3F3]"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
};

export default AboutUs;
