import { pageBanners } from "../../../data/content";
import { PageIntro } from "../../Shared/CommonSections";
import { ReviewedBy } from "../../Shared/ReviewedBy";
import { RelatedPages } from "../../Shared/RelatedPages";
import insuranceImage from "../../../assets/siteImages/home/insurance.webp";

export const InsurancePage: React.FC = () => {
  return (
    <>
      <PageIntro pageBannerInfo={pageBanners.insurance} />

      <section className="section" aria-label="Insurance we accept">
        <div className="wrap wrap-narrow">
          <p className="lead">
            TEMPO ABA proudly accepts most major commercial health plans, offering both in-network and
            out-of-network benefits, as well as Medicaid. Please note that insurance plans can differ in
            their coverage and benefits for our <strong className="font-semibold">Applied Behavior Analysis (ABA)</strong> therapy
            services.
          </p>
        </div>
      </section>

      <section className="section section--green" aria-labelledby="help-title">
        <div className="wrap grid items-center gap-12 md:grid-cols-12 md:gap-y-16 md:gap-x-6 lg:gap-x-12">
          <div className="md:col-span-5">
            <div className="photo aspect-square max-w-sm">
              <img
                alt="Family sitting together and smiling"
                loading="lazy"
                decoding="async"
                src={insuranceImage}
                width="300"
                height="300"
              />
            </div>
          </div>
          <div className="md:col-span-7">
            <h2 id="help-title" className="text-h2">Here to Help</h2>
            <p className="mt-6 text-body">
              Our team is dedicated to assisting you in understanding your benefits and coverage. We can
              help you determine which services are covered by your plan and provide clarity on the costs
              associated with therapy sessions.
            </p>
            <p className="mt-4 text-body">
              Additionally, we’re committed to working with you to establish a payment plan that fits your
              family’s budget.
            </p>
            <ReviewedBy name="TODO(reviewer name)" date="TODO(review date)" />
          </div>
        </div>
      </section>

      <RelatedPages paths={["/resources/faq", "/about/methods", "/contact"]} />
    </>
  );
};
