import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  FileSearch,
  Lock,
  Scale,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import SiteLayout, { useSiteContent } from "../components/site/SiteLayout.jsx";
import aboutHeroImg from "../assets/about-hero.jpg";
import aboutCollaborationImg from "../assets/about-collaboration.jpg";
import { LEGAL_DISCLAIMER } from "../utils/formatDate.js";

const DEFAULT_ABOUT = {
  headline: "Bringing clarity and trust to Indian property due diligence.",
  background:
    "PropertyGuard AI was created to remove uncertainty from one of life's biggest financial decisions: buying, selling, or financing real estate. Across India, critical ownership records—Sale Deeds, Encumbrance Certificates, Mutation records, and Khata/Khasra/Khatian extracts—often live in fragmented PDFs and scans with inconsistent formats. Our platform organizes every document, runs OCR and structured AI extraction, compares facts deterministically across records, and delivers clear, evidence-backed risk briefs before you commit capital.",
  mission:
    "Make preliminary property document verification fast, objective, and accessible to everyday buyers, real-estate consultants, and legal teams across every Indian state.",
  vision:
    "Become India's most trusted pre-transaction property intelligence layer—bridging raw paperwork and independent legal review.",
  achievements: [
    { title: "Document Types Supported", value: "12+" },
    { title: "Indian States & UTs", value: "28+" },
    { title: "Explainable Risk Checks", value: "10" },
    { title: "Document Storage", value: "Private Cloud" },
  ],
  journey: [
    {
      year: "2025",
      title: "Research & Legal Mapping",
      description:
        "Analyzed recurring title and encumbrance mismatches across Sale Deeds, ECs, Mutation Records, and state revenue extracts across multiple Indian jurisdictions.",
    },
    {
      year: "2026",
      title: "Web Platform & Admin Console",
      description:
        "Launched full-stack OCR extraction, deterministic cross-document checks, explainable 0–100 risk scoring, downloadable PDF reports, and an operations Admin Console.",
    },
    {
      year: "2026",
      title: "Mobile App, Payments & CMS",
      description:
        "Expanded with an Expo React Native mobile application, Razorpay billing integration, OTP email security, database backups, and a dynamic Website CMS.",
    },
  ],
  team: [
    {
      name: "Soham Mandal",
      role: "Founder & Lead Full-Stack Engineer",
      bio: "Architects the PropertyGuard AI backend, OCR and AI document extraction pipeline, web interface, and React Native mobile experience.",
    },
    {
      name: "Legal Research Desk",
      role: "Property Documentation Advisory",
      bio: "Maintains state-specific Indian land-record schemas, due diligence checklists, and transparent risk-review definitions.",
    },
    {
      name: "Platform Operations",
      role: "Security & Reliability",
      bio: "Oversees private cloud document storage, automated SHA-256 database backups, system monitoring, and customer support.",
    },
  ],
};

const CORE_VALUES = [
  {
    icon: FileSearch,
    title: "Evidence Over Assumptions",
    description:
      "Every discrepancy links back to the exact document name, page number, and quoted text snippet—never an unexplained black-box score.",
  },
  {
    icon: Lock,
    title: "Privacy by Design",
    description:
      "Sensitive property deeds are stored privately with authenticated access and short-lived signed download URLs tied strictly to account ownership.",
  },
  {
    icon: Compass,
    title: "State-Level Flexibility",
    description:
      "Indian land records vary from Khata in Karnataka to Khasra in the North and Khatian in the East. Our schema adapts without forcing irrelevant fields.",
  },
  {
    icon: Scale,
    title: "Human-in-the-Loop Clarity",
    description:
      "We prepare clean, structured briefs so qualified property-law advocates can focus on legal judgment rather than hours of manual document sorting.",
  },
];

const AUDIENCES = [
  {
    icon: Users,
    title: "Individual Homebuyers",
    description:
      "Double-check owner names, plot measurements, and encumbrance dates before paying a booking or token advance.",
  },
  {
    icon: Building2,
    title: "Property Owners & Sellers",
    description:
      "Audit your own dossier proactively to fix formatting gaps or missing certificates before listing a property for sale.",
  },
  {
    icon: Briefcase,
    title: "Real Estate Consultants",
    description:
      "Deliver polished, objective PDF verification summaries to clients across residential, commercial, and land transactions.",
  },
  {
    icon: ShieldCheck,
    title: "Legal & Advisory Teams",
    description:
      "Accelerate preliminary document intake with normalized identifiers, versioned extractions, and full audit trails.",
  },
];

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
      {/* Split Editorial Hero with Photograph */}
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-12 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
              About Us
            </p>
            <h1 className="mt-3 text-3xl font-bold leading-[1.12] tracking-tight text-[#111111] sm:text-5xl">
              {about.headline}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#525252]">
              {about.background}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/services"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#111111] px-7 text-sm font-medium text-white transition-colors hover:bg-[#2A2A2A]"
              >
                <span>Explore Services</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                to="/contact"
                className="inline-flex h-12 items-center rounded-full border border-[#111111]/25 bg-white px-7 text-sm font-medium text-[#111111] transition-colors hover:border-[#111111]"
              >
                Talk to Our Team
              </Link>
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-[#E6DFD5] bg-white p-2 shadow-sm">
              <img
                src={aboutHeroImg}
                alt="PropertyGuard AI architectural desk with property deeds and blueprints"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#E6DFD5] bg-white px-5 py-3.5 shadow-md sm:absolute sm:-bottom-5 sm:left-6 sm:mt-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F4] text-[#438D93]">
                <ShieldCheck size={19} />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#438D93]">
                  All-India Scope
                </p>
                <p className="text-xs font-bold text-[#111111]">
                  28+ States & Union Territories
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-20 px-4 pb-20 pt-6 sm:px-6 lg:px-8">
        {/* Our Goal, Mission & Vision */}
        <section className="grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-[#E6DFD5] bg-white p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF4F4] text-[#438D93]">
              <Target size={20} />
            </span>
            <h2 className="mt-4 text-lg font-bold text-[#111111]">Our Goal</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#555555]">
              Reduce costly real-estate surprises by helping users spot owner
              mismatches, area discrepancies, and missing encumbrance records
              early in the transaction process.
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
        </section>

        {/* Achievements Strip */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {achievements.map((item) => (
            <div
              key={item.title}
              className="rounded-3xl border border-[#E6DFD5] bg-white p-6 text-center"
            >
              <Award size={19} className="mx-auto text-[#438D93]" />
              <p className="mt-2 text-2xl font-bold text-[#111111] tabular-nums sm:text-3xl">
                {item.value}
              </p>
              <p className="mt-1 text-xs font-medium text-[#666666]">
                {item.title}
              </p>
            </div>
          ))}
        </section>

        {/* The Challenge We Solve + Editorial Collaboration Photograph */}
        <section className="grid items-center gap-10 rounded-3xl border border-[#E6DFD5] bg-white p-6 sm:p-10 lg:grid-cols-12">
          <div className="overflow-hidden rounded-2xl border border-[#F0EAE2] lg:col-span-6">
            <img
              src={aboutCollaborationImg}
              alt="Professionals reviewing property documents and floorplans together"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
          <div className="space-y-4 lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
              Why We Built This
            </p>
            <h2 className="text-2xl font-bold leading-snug text-[#111111] sm:text-3xl">
              Property paperwork shouldn&apos;t hide critical details in plain
              sight.
            </h2>
            <p className="text-sm leading-relaxed text-[#555555]">
              A typical Indian property transaction requires reconciling decades
              of documents—previous Sale Deeds, Encumbrance Certificates,
              mutation records, tax receipts, and survey extracts. Manual
              comparison across inconsistent scans is slow and error-prone.
            </p>
            <ul className="space-y-2.5 pt-1 text-sm text-[#333333]">
              {[
                "Spot mismatched owner, seller, and buyer names quickly",
                "Convert and compare property areas across standard units",
                "Normalize Survey, Plot, Khata, Khasra, and Khatian numbers",
                "Export clean, shareable PDF dossiers for legal review",
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2
                    size={16}
                    className="mt-0.5 shrink-0 text-[#438D93]"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Core Values */}
        <section>
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
              How We Work
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#111111] sm:text-3xl">
              Our Core Principles
            </h2>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_VALUES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-3xl border border-[#E6DFD5] bg-white p-6"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EAF4F4] text-[#438D93]">
                  <Icon size={18} strokeWidth={1.8} />
                </span>
                <h3 className="mt-4 text-sm font-bold text-[#111111]">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#555555]">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Who We Serve */}
        <section>
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
              Who We Serve
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#111111] sm:text-3xl">
              Designed for every side of the transaction
            </h2>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-3xl border border-[#E6DFD5] bg-[#FAF7F2] p-6"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#111111] border border-[#E6DFD5]">
                  <Icon size={18} strokeWidth={1.7} />
                </span>
                <h3 className="mt-4 text-sm font-bold text-[#111111]">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#555555]">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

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
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#111111] text-white">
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

        {/* Legal Decision-Support Notice */}
        <div className="flex items-start gap-3 rounded-2xl border border-[#E6DFD5] bg-white px-5 py-4 text-xs leading-relaxed text-[#555555]">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F4] text-[#438D93]">
            <Scale size={15} />
          </span>
          <p className="pt-0.5">{LEGAL_DISCLAIMER}</p>
        </div>

        {/* Bottom CTA */}
        <div className="flex flex-col items-center justify-between gap-4 rounded-3xl bg-[#111111] p-8 text-white sm:flex-row sm:p-10">
          <div>
            <h2 className="text-xl font-bold sm:text-2xl">
              Want to collaborate or learn more?
            </h2>
            <p className="mt-1 text-xs text-[#CCCCCC]">
              Reach out for partnerships, product walkthroughs, or open roles.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/careers"
              className="rounded-full border border-white/30 px-6 py-2.5 text-xs font-medium text-white hover:bg-white/10"
            >
              View Careers
            </Link>
            <Link
              to="/contact"
              className="rounded-full bg-white px-6 py-2.5 text-xs font-semibold text-[#111111] hover:bg-[#F3F3F3]"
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
