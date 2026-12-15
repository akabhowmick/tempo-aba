import { pageBanners, contactNextSteps } from "../../../data/content";
import { PageIntro, SectionHead } from "../../Shared/CommonSections";
import { RelatedPages } from "../../Shared/RelatedPages";
import { ContactInfoBox } from "../../Shared/ContactInfoBox";

export const ContactPage = () => {
  return (
    <>
      <PageIntro pageBannerInfo={pageBanners.contact} />
      <section className="section section--tight" aria-labelledby="next-steps">
        <div className="wrap wrap-narrow">
          <SectionHead no="01" id="next-steps" title={contactNextSteps.heading} />
          <p className="mt-6 text-body">{contactNextSteps.body}</p>
        </div>
      </section>
      <section className="section section--green section--tight" aria-label="Contact form">
        <div className="wrap wrap-narrow">
          <ContactInfoBox />
        </div>
      </section>
      <RelatedPages paths={["/resources/faq", "/resources/insurance", "/about/methods"]} />
    </>
  );
};
