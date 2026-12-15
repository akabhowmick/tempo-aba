import { useEffect } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { getLegalDocument } from "../../../data/legalContent";
import { PageIntro } from "../../Shared/CommonSections";

export const LegalPage = () => {
  const { policy } = useParams<{ policy: string }>();
  const legalDoc = getLegalDocument(policy);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [policy]);

  if (!legalDoc) {
    return <Navigate to="/legal" replace />;
  }

  return (
    <>
      <PageIntro
        pageBannerInfo={{
          eyebrow: "Legal",
          title: legalDoc.title,
          subtitle: `Effective date: ${legalDoc.effectiveDate} | Last updated: ${legalDoc.lastUpdated}`,
        }}
      />
      <section className="section" aria-label={legalDoc.title}>
        <div className="wrap wrap-narrow">
          <div className="space-y-12">
            {legalDoc.sections.map((section, index) => (
              <div key={index} className={index > 0 ? "rule pt-10" : ""}>
                {section.heading && <h2 className="mb-4 text-[1.5rem] md:text-[1.75rem]">{section.heading}</h2>}
                <div className="prose-tempo">
                  {section.paragraphs?.map((paragraph, pIndex) => (
                    <p key={pIndex}>{paragraph}</p>
                  ))}
                  {section.bullets && (
                    <ul className="space-y-1">
                      {section.bullets.map((bullet, bIndex) => (
                        <li key={bIndex}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="rule mt-14 pt-8">
            <Link to="/legal" className="arrow-link" onClick={() => window.scrollTo(0, 0)}>
              <span className="link-u">← Back to Legal and Privacy Center</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
