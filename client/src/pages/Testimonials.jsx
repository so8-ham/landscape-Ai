import { Quote, Star } from "lucide-react";
import SiteLayout, { useSiteContent } from "../components/site/SiteLayout.jsx";
import { PageLoader } from "../components/common/Loader.jsx";

const Testimonials = () => {
  const { content, loading } = useSiteContent();
  const testimonials = content?.testimonials || [];

  return (
    <SiteLayout content={content}>
      <section className="bg-[#0B1E3B] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#99F6E4]">
            Testimonials & Reviews
          </p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Customer Stories & Verification Experiences
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#CBD5E1]">
            Feedback from property buyers, consultants, and real-estate firms
            across India.
          </p>
        </div>
      </section>

      {loading ? (
        <PageLoader label="Loading testimonials..." />
      ) : (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((item) => (
              <div
                key={item.name}
                className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5 text-[#D97706]">
                    {Array.from({ length: item.rating || 5 }).map((_, i) => (
                      <Star key={i} size={15} fill="currentColor" />
                    ))}
                  </div>
                  <Quote size={18} className="text-[#CBD5E1]" />
                </div>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-[#334155]">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <div className="mt-5 border-t border-[#F1F5F9] pt-4">
                  <p className="text-sm font-bold text-[#0B1E3B]">{item.name}</p>
                  <p className="text-xs text-[#64748B]">
                    {item.role} • {item.company}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </SiteLayout>
  );
};

export default Testimonials;
