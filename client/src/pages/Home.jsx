import { Link } from "react-router-dom";
import {
  ArrowRight,
  FileSearch,
  FileText,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import useAuth from "../hooks/useAuth.js";
import { LEGAL_DISCLAIMER } from "../utils/formatDate.js";

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#0F172A]">
      {/* Header */}
      <header className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F766E] text-white">
              <ShieldCheck size={17} strokeWidth={1.75} />
            </span>
            <span className="text-sm font-semibold tracking-tight text-[#0F172A]">
              PropertyGuard AI
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#0F766E] px-4 py-2 text-sm font-medium text-white hover:bg-[#115E59]"
              >
                <span>Open Workspace</span>
                <ArrowRight size={15} strokeWidth={1.75} />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex min-h-[40px] items-center rounded-md px-3.5 py-2 text-sm font-medium text-[#475569] hover:text-[#0F172A]"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex min-h-[40px] items-center rounded-md bg-[#0F766E] px-4 py-2 text-sm font-medium text-white hover:bg-[#115E59]"
                >
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Hero */}
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
              Verify Before You Invest
            </p>
            <h1 className="text-3xl font-bold leading-tight text-[#0F172A] sm:text-4xl">
              Preliminary Property Document Verification for Indian Real Estate
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#475569]">
              Organize property dossiers, extract text and land identifiers from
              Sale Deeds, Encumbrance Certificates, and Khata/Khasra records,
              flag cross-document discrepancies, and export structured PDF due
              diligence briefs.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to={isAuthenticated ? "/dashboard" : "/register"}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#0F766E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#115E59]"
              >
                <span>
                  {isAuthenticated ? "Go to Dashboard" : "Start a Property Audit"}
                </span>
                <ArrowRight size={16} strokeWidth={1.75} />
              </Link>
              <Link
                to="/login"
                className="inline-flex min-h-[44px] items-center rounded-md border border-[#D1D5DB] bg-white px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Sign In to Workspace
              </Link>
            </div>

            <div className="mt-8 rounded-md border border-[#E5E7EB] bg-white p-4">
              <div className="flex items-start gap-2.5">
                <Scale
                  size={16}
                  strokeWidth={1.6}
                  className="mt-0.5 shrink-0 text-[#0F766E]"
                />
                <p className="text-xs leading-relaxed text-[#475569]">
                  {LEGAL_DISCLAIMER}
                </p>
              </div>
            </div>
          </div>

          {/* Sample Audit Dossier Preview (Crisp Product Artifact) */}
          <div className="lg:col-span-5">
            <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
              <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3.5">
                <div>
                  <span className="font-mono-id text-[11px] font-medium text-[#64748B]">
                    ANL-20261201-8F3A21
                  </span>
                  <h2 className="mt-0.5 text-sm font-semibold text-[#0F172A]">
                    Plot 14, Bidhannagar Sector V
                  </h2>
                </div>
                <span className="rounded border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 text-[11px] font-semibold text-[#DC2626] tabular-nums">
                  45 / 100 HIGH
                </span>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A]">
                      Property Area Discrepancy
                    </span>
                    <span className="font-mono-id text-[#DC2626]">+20 pts</span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded border border-[#E5E7EB] bg-white p-2">
                      <span className="block text-[#64748B]">Sale Deed (p. 2)</span>
                      <span className="font-mono-id font-medium text-[#0F172A]">
                        2,400 Sq. Ft
                      </span>
                    </div>
                    <div className="rounded border border-[#FECACA] bg-[#FEF2F2] p-2">
                      <span className="block text-[#991B1B]">
                        Encumbrance Cert. (p. 1)
                      </span>
                      <span className="font-mono-id font-medium text-[#991B1B]">
                        2,800 Sq. Ft
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0F172A]">
                      Survey Number Verified
                    </span>
                    <span className="font-mono-id text-[#15803D]">Consistent</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#475569]">
                    Normalized identifier{" "}
                    <span className="font-mono-id font-medium text-[#0F172A]">
                      104/2
                    </span>{" "}
                    matched across 2 uploaded records.
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-[11px] text-[#64748B]">
                <span>2 Documents • 4 Pages OCR</span>
                <span>Exportable PDF Brief</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Step Workflow */}
        <section className="mt-14 border-t border-[#E5E7EB] pt-10">
          <h2 className="text-lg font-semibold text-[#0F172A]">
            Structured Three-Stage Review Workflow
          </h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
              <FileText size={18} strokeWidth={1.6} className="text-[#0F766E]" />
              <h3 className="mt-3 text-sm font-semibold text-[#0F172A]">
                1. Build Property Dossier
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                Record Indian state-specific identifiers including Survey, Plot,
                Khata, Khasra, or Khatian numbers alongside area and owner details.
              </p>
            </div>
            <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
              <FileSearch size={18} strokeWidth={1.6} className="text-[#0F766E]" />
              <h3 className="mt-3 text-sm font-semibold text-[#0F172A]">
                2. OCR & Structured Extraction
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                Upload PDFs or scanned images securely. Extract party names,
                registration dates, and plot bounds with page-level citations.
              </p>
            </div>
            <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
              <ShieldAlert size={18} strokeWidth={1.6} className="text-[#0F766E]" />
              <h3 className="mt-3 text-sm font-semibold text-[#0F172A]">
                3. Cross-Check & PDF Report
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                Compare records deterministically, review evidence-backed risk
                indicators, and download a formatted due diligence report.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Home;
