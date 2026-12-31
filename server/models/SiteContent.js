import mongoose from "mongoose";

const siteContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "default",
      unique: true,
      immutable: true,
    },
    brand: {
      name: { type: String, default: "PropertyGuard AI" },
      tagline: { type: String, default: "Verify Before You Invest." },
      logoUrl: { type: String, default: "" },
    },
    home: {
      heroBadge: {
        type: String,
        default: "AI-Powered Property Due Diligence Platform",
      },
      heroTitle: {
        type: String,
        default: "Clear Property Insights Before You Sign Any Deed",
      },
      heroSubtitle: {
        type: String,
        default:
          "Structured OCR extraction, cross-document verification, and explainable risk briefs for Indian real-estate records—built for buyers, law firms, and investors.",
      },
      heroImageUrl: { type: String, default: "" },
      primaryCtaText: { type: String, default: "Start Property Audit" },
      secondaryCtaText: { type: String, default: "Explore Services" },
      visionTitle: {
        type: String,
        default: "Transparent Real-Estate Verification Across India",
      },
      visionText: {
        type: String,
        default:
          "Property transactions shouldn't rely on fragmented paperwork or hidden mismatches. PropertyGuard AI brings structured clarity to Sale Deeds, Encumbrance Certificates, and state land records before you commit capital.",
      },
      stats: {
        type: [
          {
            label: String,
            value: String,
          },
        ],
        default: [
          { label: "Document Types Supported", value: "12+" },
          { label: "Indian States Covered", value: "28+" },
          { label: "Explainable Risk Factors", value: "10" },
          { label: "Avg. Initial Audit Time", value: "< 2 min" },
        ],
      },
      usps: {
        type: [
          {
            title: String,
            description: String,
          },
        ],
        default: [
          {
            title: "Deterministic Cross-Checks",
            description:
              "Normalizes survey, plot, khata, khasra, and area units across multiple documents to surface concrete discrepancies without guesswork.",
          },
          {
            title: "Page-Level Evidence Citations",
            description:
              "Every flagged risk links directly back to the source document, page number, and quoted OCR snippet for quick legal review.",
          },
          {
            title: "Built for Indian Land Records",
            description:
              "Handles varied state-specific terminology, ownership transfer chains, and private encrypted Cloudinary document storage.",
          },
          {
            title: "Audit-Ready PDF Briefs",
            description:
              "Export professional due diligence dossiers with severity breakdowns, recommendations, and clear legal disclaimers.",
          },
        ],
      },
    },
    about: {
      headline: {
        type: String,
        default: "Bringing Structure & Trust to Property Due Diligence",
      },
      background: {
        type: String,
        default:
          "PropertyGuard AI was founded to solve a recurring challenge in Indian real estate: verifying fragmented, multi-page legal records before a purchase or loan. We combine modern OCR, structured AI extraction, and transparent rule-based comparison into a single secure workspace.",
      },
      mission: {
        type: String,
        default:
          "Empower individual buyers, legal professionals, and real-estate organizations to identify potential document discrepancies early and make informed verification decisions.",
      },
      vision: {
        type: String,
        default:
          "Become India's most trusted preliminary property document intelligence layer—bridging raw paperwork and professional legal counsel.",
      },
      achievements: {
        type: [
          {
            title: String,
            value: String,
          },
        ],
        default: [
          { title: "Automated OCR Pipeline", value: "PDF & Scans" },
          { title: "Encrypted Storage", value: "Private Cloud" },
          { title: "Platform Availability", value: "Web & Mobile" },
        ],
      },
      journey: {
        type: [
          {
            year: String,
            title: String,
            description: String,
          },
        ],
        default: [
          {
            year: "2025",
            title: "Platform Concept & Legal Research",
            description:
              "Mapped common title and encumbrance discrepancies across Sale Deeds, ECs, and revenue records in multiple Indian states.",
          },
          {
            year: "2026",
            title: "Full-Stack Web & Admin Console Launch",
            description:
              "Released the PropertyGuard AI web platform with OCR, structured AI extraction, explainable risk scoring, PDF reports, and admin monitoring.",
          },
          {
            year: "2026",
            title: "Mobile App & Enterprise CMS Expansion",
            description:
              "Expanded with an Expo React Native mobile app, Razorpay billing integration, and dynamic content management.",
          },
        ],
      },
      team: {
        type: [
          {
            name: String,
            role: String,
            bio: String,
            avatarUrl: String,
          },
        ],
        default: [
          {
            name: "Soham Mandal",
            role: "Founder & Lead Engineer",
            bio: "Architecting full-stack legal-tech systems, document pipelines, and accessible user experiences.",
            avatarUrl: "",
          },
          {
            name: "PropertyGuard Legal Research Desk",
            role: "Advisory & Documentation",
            bio: "Refining Indian land-record schemas, due diligence checklists, and transparent risk-review workflows.",
            avatarUrl: "",
          },
        ],
      },
    },
    services: {
      type: [
        {
          title: String,
          category: String,
          description: String,
          priceLabel: String,
          features: [String],
          planId: String,
        },
      ],
      default: [
        {
          title: "Single Property Audit",
          category: "Individual Buyers",
          description:
            "Upload Sale Deeds, Tax Receipts, and Encumbrance Certificates for a complete preliminary verification brief.",
          priceLabel: "₹499 / 3 credits",
          features: [
            "OCR & structured field extraction",
            "Cross-document mismatch detection",
            "Downloadable PDF audit report",
          ],
          planId: "BASIC_PACK",
        },
        {
          title: "Investor Pro Due Diligence",
          category: "Investors & Brokers",
          description:
            "Review multiple deals faster with versioned extractions, priority processing, and explainable risk scores.",
          priceLabel: "₹1,499 / 12 credits",
          features: [
            "12 full AI property analyses",
            "Complete extraction version history",
            "Unlimited PDF dossier downloads",
          ],
          planId: "PRO_PACK",
        },
        {
          title: "Business Portfolio Suite",
          category: "Agencies & Legal Teams",
          description:
            "Centralized workspace with Admin Console, role-based access, activity logs, and database backup tools.",
          priceLabel: "₹3,999 / 40 credits",
          features: [
            "40 full AI property analyses",
            "Admin monitoring & audit trails",
            "Dedicated backup & recovery tools",
          ],
          planId: "ENTERPRISE_PACK",
        },
      ],
    },
    clients: {
      type: [
        {
          name: String,
          type: String,
          description: String,
          logoUrl: String,
        },
      ],
      default: [
        {
          name: "Bengal Realty Advisory",
          type: "Strategic Partner",
          description: "Pre-transaction document screening for residential buyers.",
          logoUrl: "",
        },
        {
          name: "Apex Title Consultants",
          type: "Legal Network",
          description: "Preliminary OCR dossier intake prior to advocate sign-off.",
          logoUrl: "",
        },
        {
          name: "MetroLand Holdings",
          type: "Enterprise Client",
          description: "Multi-district land identifier consistency tracking.",
          logoUrl: "",
        },
        {
          name: "UrbanAsset Ventures",
          type: "Investor Partner",
          description: "Structured risk briefs for commercial acquisitions.",
          logoUrl: "",
        },
        {
          name: "Deccan Legal Associates",
          type: "Advisory Alliance",
          description: "Faster property deed prep and citation verification before client meetings.",
          logoUrl: "",
        },
        {
          name: "ClearPlot PropTech",
          type: "Technology Partner",
          description: "Integrated document verification workflows for verified property listings.",
          logoUrl: "",
        },
      ],
    },
    testimonials: {
      type: [
        {
          name: String,
          role: String,
          company: String,
          rating: { type: Number, default: 5, min: 1, max: 5 },
          quote: String,
        },
      ],
      default: [
        {
          name: "Anirban Roy",
          role: "Property Buyer",
          company: "Kolkata",
          rating: 5,
          quote:
            "PropertyGuard AI immediately caught an area mismatch between our draft Sale Deed and the Encumbrance Certificate before we paid the token amount.",
        },
        {
          name: "Priya Deshmukh",
          role: "Real Estate Consultant",
          company: "Pune",
          rating: 5,
          quote:
            "The page-level citations save our team hours. Clients appreciate receiving a clean, objective PDF dossier before visiting our legal counsel.",
        },
        {
          name: "Rohan Kulkarni",
          role: "Managing Partner",
          company: "Deccan Realty Group",
          rating: 4,
          quote:
            "Having structured fields for Survey, Plot, and Khata numbers across different states makes portfolio reviews dramatically simpler.",
        },
      ],
    },
    faqs: {
      type: [
        {
          category: String,
          question: String,
          answer: String,
        },
      ],
      default: [
        {
          category: "General",
          question: "Does PropertyGuard AI certify clear legal title?",
          answer:
            "No. PropertyGuard AI is a preliminary decision-support tool that highlights potential discrepancies and missing details. Always verify original records with a qualified property-law advocate.",
        },
        {
          category: "Documents",
          question: "Which file formats and document types are supported?",
          answer:
            "You can upload PDF, JPG, JPEG, and PNG files up to 10 MB, including Sale Deeds, Title Deeds, Encumbrance Certificates, Mutation Certificates, Khata/Khasra/Khatian records, and Tax Receipts.",
        },
        {
          category: "Security",
          question: "Are my uploaded property documents kept private?",
          answer:
            "Yes. Files are stored in private, authenticated cloud storage and served only through short-lived signed URLs verified against your account ownership.",
        },
        {
          category: "Billing",
          question: "How do Razorpay payment credits work?",
          answer:
            "Choose a credit pack on the Billing page and complete payment securely via Razorpay (UPI, cards, netbanking). Credits are added after server-side HMAC signature verification.",
        },
      ],
    },
    contact: {
      email: { type: String, default: "support@propertyguard.ai" },
      phone: { type: String, default: "+91 90000 00000" },
      address: {
        type: String,
        default: "Sector V, Salt Lake, Kolkata, West Bengal 700091, India",
      },
      supportHours: {
        type: String,
        default: "Mon – Sat, 9:30 AM – 6:30 PM IST",
      },
      bannerNote: {
        type: String,
        default:
          "Reach out for enterprise demos, partnership inquiries, or platform support.",
      },
    },
    legal: {
      lastUpdated: { type: String, default: "December 2026" },
      privacyPolicy: {
        type: String,
        default:
          "PropertyGuard AI collects only the information necessary to create your account, store uploaded property documents securely, execute OCR/AI analysis, and process billing through Razorpay. Uploaded documents are stored privately with controlled access and are never sold to third parties. Passwords and OTP verification codes are stored strictly as cryptographic hashes. Users may request account deactivation or document deletion at any time.",
      },
      termsOfService: {
        type: String,
        default:
          "By accessing PropertyGuard AI, you agree to use the platform strictly as a preliminary document analysis and decision-support tool. Automated outputs—including OCR text, AI-extracted fields, cross-document comparisons, and prototype risk scores—do not constitute legal advice, a title certificate, or a guarantee of ownership safety. Users are solely responsible for verifying findings against original documents and authoritative government registries with qualified legal counsel.",
      },
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

const SiteContent = mongoose.model("SiteContent", siteContentSchema);

export default SiteContent;
