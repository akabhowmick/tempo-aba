import { pageBanners } from "../../../data/content";
import { membersContent } from "../../../data/memberContent";
import { abaText } from "../../../data/randomText";
import { PageIntro, SectionHead } from "../../Shared/CommonSections";
import { ReviewedBy } from "../../Shared/ReviewedBy";
import { ContentSection } from "./ContentSection";

export const ABAautism = () => {
  return (
    <>
      <PageIntro pageBannerInfo={pageBanners.aba} />

      <section className="section" aria-labelledby="aba-1">
        <div className="wrap">
          <SectionHead no="01" id="aba-1" title={abaText.abaPage.section1.title} />
          <div className="mt-12 md:mt-16">
            <ContentSection
              paragraph={abaText.abaPage.section1.paragraph1}
              image={membersContent.image8}
              alt="Illustration of parents and children in a school hallway"
              index={1}
            />
          </div>
        </div>
      </section>

      <section className="section section--green" aria-labelledby="aba-2">
        <div className="wrap">
          <SectionHead no="02" id="aba-2" title={abaText.abaPage.section2.title} />
          <div className="mt-12 space-y-16 md:mt-16 md:space-y-24">
            <ContentSection
              paragraph={abaText.abaPage.section2.paragraph1}
              image={membersContent.image9}
              alt="Two smiling children doing schoolwork at a classroom table with their teacher"
              index={2}
            />
            <ContentSection
              paragraph={abaText.abaPage.section2.paragraph2}
              image={membersContent.image7}
              alt="A teacher working with children at a table"
              index={1}
            />
            <ContentSection
              paragraph={abaText.abaPage.section2.paragraph3}
              image={membersContent.image3}
              alt="A teacher showing materials to a young boy in a red sweater"
              index={2}
            />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="aba-3">
        <div className="wrap">
          <SectionHead no="03" id="aba-3" title={abaText.abaPage.section3.title} />
          <div className="mt-12 md:mt-16">
            <ContentSection
              paragraph={abaText.abaPage.section3.paragraph1}
              image={membersContent.image1}
              alt="A boy laughing while a therapist sits across from him at a table"
              index={1}
            />
          </div>
          <ReviewedBy name="TODO(reviewer name)" date="TODO(review date)" />
        </div>
      </section>
    </>
  );
};
