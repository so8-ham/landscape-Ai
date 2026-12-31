import { Building2, Handshake } from "lucide-react";
import SiteLayout, { useSiteContent } from "../components/site/SiteLayout.jsx";

const DEFAULT_CLIENTS = [
  {
    name: "Bengal Realty Advisory",
    type: "Strategic Partner",
    description:
      "Pre-transaction document screening for residential buyers across West Bengal.",
  },
  {
    name: "Apex Title Consultants",
    type: "Legal Network",
    description:
      "Preliminary OCR dossier intake prior to advocate title sign-off.",
  },
  {
    name: "MetroLand Holdings",
    type: "Enterprise Client",
    description:
      "Multi-district land identifier consistency tracking and portfolio review.",
  },
  {
    name: "UrbanAsset Ventures",
    type: "Investor Partner",
    description:
      "Structured risk briefs and area reconciliation for commercial acquisitions.",
  },
  {
    name: "Deccan Legal Associates",
    type: "Advisory Alliance",
    description:
      "Faster property deed prep and citation verification before client meetings.",
  },
  {
    name: "ClearPlot PropTech",
    type: "Technology Partner",
    description:
      "Integrated document verification workflows for verified property listings.",
  },
];

const Clients = () => {
  const { content } = useSiteContent();
  const clients =
    content?.clients?.length > 0 ? content.clients : DEFAULT_CLIENTS;

  return (
    <SiteLayout content={content}>
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
            Our Clients & Partners
          </p>
          <h1 className="mt-3 text-3xl font-bold text-[#111111] sm:text-5xl">
            Trusted across real estate,{" "}
            <span className="text-[#438D93]">and legal teams.</span>
          </h1>
          <p className="mt-4 text-base text-[#525252]">
            Organizations, advisory firms, and strategic alliances collaborating
            with PropertyGuard AI to bring clarity to property records.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {clients.map((client) => (
            <div
              key={client.name}
              className="rounded-3xl border border-[#E6DFD5] bg-white p-7"
            >
              {client.logoUrl ? (
                <img
                  src={client.logoUrl}
                  alt={client.name}
                  className="h-12 w-12 rounded-xl object-contain"
                />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4F4] text-[#438D93]">
                  <Building2 size={22} />
                </span>
              )}
              <h2 className="mt-4 text-lg font-bold text-[#111111]">
                {client.name}
              </h2>
              <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#438D93]">
                <Handshake size={13} />
                {client.type}
              </span>
              <p className="mt-3 text-xs leading-relaxed text-[#555555]">
                {client.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
};

export default Clients;
