import { pageBanners } from "../../../data/content.ts";
import { savedMissionImage } from "../../../data/memberContent";
import { missionContent } from "../../../data/memberContent.tsx";
import { PageIntro, SectionHead } from "../../Shared/CommonSections.tsx";

export const MissionPage: React.FC = () => {
  return (
    <>
      <PageIntro pageBannerInfo={pageBanners.mission} />

      <section className="section" aria-label="Our mission">
        <div className="wrap grid items-center gap-12 md:grid-cols-12 md:gap-y-16 md:gap-x-6 lg:gap-x-12">
          <div className="space-y-6 md:col-span-7">
            <p className="lead">{missionContent.mission.paragraph1.trim()}</p>
            <p className="text-body">{missionContent.mission.paragraph2}</p>
          </div>
          <div className="md:col-span-5">
            <div className="photo aspect-[4/5]">
              <img
                alt="A teacher at a whiteboard with children seated in a classroom"
                loading="lazy"
                decoding="async"
                width={600}
                height={400}
                src={savedMissionImage}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section section--green" aria-labelledby="principles-title">
        <div className="wrap">
          <SectionHead no="01" id="principles-title" title={missionContent.guidingPrinciple.title} />
          <ul className="mt-14 grid gap-x-16 md:mt-20 md:grid-cols-2">
            {missionContent.guidingPrinciple.principles.map((principle) => (
              <li key={principle.title} className="rule-strong flex flex-wrap items-start gap-6 py-10">
                {principle.icon}
                <div className="min-w-0 flex-1 basis-[12rem]">
                  <h3 className="text-h3">{principle.title}</h3>
                  <p className="mt-3 text-body">{principle.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
};
