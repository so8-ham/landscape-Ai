import { Quote, Star } from "lucide-react";
import SiteLayout, { useSiteContent } from "../components/site/SiteLayout.jsx";

const DEFAULT_TESTIMONIALS = [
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
      "The page-level citations save our team hours. Clients appreciate receiving a clean, objective PDF dossier before visiting legal counsel.",
  },
  {
    name: "Rohan Kulkarni",
    role: "Managing Partner",
    company: "Deccan Realty Group",
    rating: 5,
    quote:
      "Having structured fields for Survey, Plot, and Khata numbers across states makes portfolio reviews dramatically simpler.",
  },
];

const Testimonials = () => {
  const { content } = useSiteContent();
  const testimonials =
    content?.testimonials?.length > 0
      ? content.testimonials
      : DEFAULT_TESTIMONIALS;

  return (
    <SiteLayout content={content}>
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#438D93]">
            Testimonials & Reviews
          </p>
          <h1 className="mt-3 text-3xl font-bold text-[#111111] sm:text-5xl">
            Real feedback,{" "}
            <span className="text-[#438D93]">from real buyers.</span>
          </h1>
          <p className="mt-4 text-base text-[#525252]">
            Experiences from property buyers, consultants, and real-estate
            teams using PropertyGuard AI across India.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((item) => (
            <div
              key={item.name}
              className="flex flex-col rounded-3xl border border-[#E6DFD5] bg-white p-7"
            >
              <div className="flex items-center justify-between">
                <div className="flex gap-0.5 text-[#D97706]">
                  {Array.from({ length: item.rating || 5 }).map((_, i) => (
                    <Star key={i} size={15} fill="currentColor" />
                  ))}
                </div>
                <Quote size={18} className="text-[#D8D0C5]" />
              </div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-[#444444]">
                &ldquo;{item.quote}&rdquo;
              </p>
              <div className="mt-5 border-t border-[#F0EAE2] pt-4">
                <p className="text-sm font-bold text-[#111111]">{item.name}</p>
                <p className="text-xs text-[#666666]">
                  {item.role} • {item.company}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
};

export default Testimonials;
