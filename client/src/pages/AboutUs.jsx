import { Award, Compass, ShieldCheck, Target } from "lucide-react";
import SiteLayout, { useSiteContent } from "../components/site/SiteLayout.jsx";
import { PageLoader } from "../components/common/Loader.jsx";

const AboutUs = () => {
  const { content, loading } = useSiteContent();
  const about = content?.about || {};

  return (
    <SiteLayout content={content}>
      <section className="bg-[#0B1E3B] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#99F6E4]">
            About PropertyGuard AI
          </p>
          <h1 className="mt-2 max-w-3xl text-3xl font-bold sm:text-4xl">
            {about.headline ||
              "Bringing Structure & Trust to Property Due Diligence"}
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
            {about.background}
          </p>
        </div>
      </section>

      {loading ? (
        <PageLoader label="Loading company profile..." />
      ) : (
        <div className="mx-auto max-w-7xl space-y-14 px-4 py-14 sm:px-6 lg:px-8">
          {/* Mission & Vision */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-7">
              <Target size={22} className="text-[#0F766E]" />
              <h2 className="mt-3 text-lg font-bold text-[#0B1E3B]">
                Our Mission
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                {about.mission}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-7">
              <Compass size={22} className="text-[#0F766E]" />
              <h2 className="mt-3 text-lg font-bold text-[#0B1E3B]">
                Our Vision
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                {about.vision}
              </p>
            </div>
          </div>

          {/* Achievements */}
          {(about.achievements || []).length > 0 && (
            <div className="grid gap-4 sm:grid-cols-3">
              {about.achievements.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-center"
                >
                  <Award size={20} className="mx-auto text-[#0F766E]" />
                  <p className="mt-2 text-2xl font-bold text-[#0B1E3B]">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">{item.title}</p>
                </div>
              ))}
            </div>
          )}

          {/* Journey Timeline */}
          {(about.journey || []).length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-[#0B1E3B]">Our Journey</h2>
              <div className="mt-6 grid gap-5 md:grid-cols-3">
                {about.journey.map((step) => (
                  <div
                    key={step.title}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-6"
                  >
                    <span className="font-mono-id rounded bg-[#EFF6FF] px-2.5 py-1 text-xs font-bold text-[#1E3A8A]">
                      {step.year}
                    </span>
                    <h3 className="mt-3 text-base font-bold text-[#0B1E3B]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                      {step.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Team */}
          {(about.team || []).length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-[#0B1E3B]">
                Leadership & Team
              </h2>
              <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {about.team.map((member) => (
                  <div
                    key={member.name}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-6"
                  >
                    <div className="flex items-center gap-3">
                      {member.avatarUrl ? (
                        <img
                          src={member.avatarUrl}
                          alt={member.name}
                          className="h-12 w-12 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0B1E3B] text-white">
                          <ShieldCheck size={20} />
                        </span>
                      )}
                      <div>
                        <h3 className="text-sm font-bold text-[#0B1E3B]">
                          {member.name}
                        </h3>
                        <p className="text-xs font-medium text-[#0F766E]">
                          {member.role}
                        </p>
                      </div>
                    </div>
                    <p className="mt-4 text-xs leading-relaxed text-[#475569]">
                      {member.bio}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </SiteLayout>
  );
};

export default AboutUs;
