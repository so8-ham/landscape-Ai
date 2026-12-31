import { Building2, Handshake } from "lucide-react";
import SiteLayout, { useSiteContent } from "../components/site/SiteLayout.jsx";
import { PageLoader } from "../components/common/Loader.jsx";

const Clients = () => {
  const { content, loading } = useSiteContent();
  const clients = content?.clients || [];

  return (
    <SiteLayout content={content}>
      <section className="bg-[#0B1E3B] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#99F6E4]">
            Clients & Partners
          </p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Trusted Collaborations Across Real Estate & Legal Advisory
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#CBD5E1]">
            Organizations and advisory practices using PropertyGuard AI for
            faster, cleaner preliminary document reviews.
          </p>
        </div>
      </section>

      {loading ? (
        <PageLoader label="Loading partners..." />
      ) : (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {clients.map((client) => (
              <div
                key={client.name}
                className="rounded-xl border border-[#E2E8F0] bg-white p-6"
              >
                {client.logoUrl ? (
                  <img
                    src={client.logoUrl}
                    alt={client.name}
                    className="h-12 w-12 rounded-md object-contain"
                  />
                ) : (
                  <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#0B1E3B]">
                    <Building2 size={22} />
                  </span>
                )}
                <h2 className="mt-4 text-base font-bold text-[#0B1E3B]">
                  {client.name}
                </h2>
                <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F766E]">
                  <Handshake size={12} />
                  {client.type}
                </span>
                <p className="mt-2.5 text-xs leading-relaxed text-[#475569]">
                  {client.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </SiteLayout>
  );
};

export default Clients;
