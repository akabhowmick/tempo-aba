import React from "react";
import { PageIntro } from "../../Shared/CommonSections";
import { pageBanners } from "../../../data/content";
import { faqItems } from "../../../data/faqItems";
import { ReviewedBy } from "../../Shared/ReviewedBy";
import { RelatedPages } from "../../Shared/RelatedPages";
import { JsonLd } from "../../Shared/JsonLd";
import { faqPageSchema } from "../../../seo/structuredData";

// Native <details>: keyboard and screen-reader behavior come from the platform, and the answers stay
// in the prerendered HTML.
const FaqPage: React.FC = () => {
  return (
    <>
      <JsonLd data={faqPageSchema(faqItems)} />
      <PageIntro pageBannerInfo={pageBanners.faq} />
      <section className="section" aria-label="Frequently Asked Questions">
        <div className="wrap wrap-narrow">
          <div className="rule-strong">
            {faqItems.map((item, index) => (
              <details key={item.question} className="faq rule first:border-t-0">
                <summary className="flex min-h-[44px] items-baseline gap-5 py-6 md:py-7">
                  <span className="font-display text-[1.375rem] italic leading-none text-accent" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h2 className="flex-1 text-h4">{item.question}</h2>
                  <svg className="plus h-4 w-4 shrink-0 self-center text-accent" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2">
                    <path d="M8 0v16M0 8h16" />
                  </svg>
                </summary>
                <p className="pb-8 pl-[3.25rem] text-body">{item.answer}</p>
              </details>
            ))}
          </div>
          <ReviewedBy name="TODO(reviewer name)" date="TODO(review date)" />
        </div>
      </section>
      <RelatedPages paths={["/resources/insurance", "/about/methods", "/contact"]} />
    </>
  );
};

export default FaqPage;
