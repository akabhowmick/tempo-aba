import { Link } from "react-router-dom";
import { legalDocuments } from "../../../data/legalContent";
import { Arrow, PageIntro } from "../../Shared/CommonSections";

export const LegalCenter = () => {
  return (
    <>
      <PageIntro
        pageBannerInfo={{
          eyebrow: "Legal",
          title: "Legal and Privacy Center",
          subtitle:
            "These documents explain how Tempo handles privacy, communication, accessibility, and use of our website. We know legal language can feel complicated, so we have tried to keep things clear. If anything here raises a question, please reach out to our team any time.",
        }}
      />
      <section className="section" aria-label="Legal documents">
        <div className="wrap">
          <ul className="grid gap-x-12 md:grid-cols-2 lg:grid-cols-3">
            {legalDocuments.map((doc) => (
              <li key={doc.slug} className="rule-strong">
                <Link
                  to={`/legal/${doc.slug}`}
                  onClick={() => window.scrollTo(0, 0)}
                  className="block h-full py-8 text-ink no-underline hover:text-ink"
                >
                  <h2 className="text-h3">{doc.title}</h2>
                  <p className="mt-3 text-small text-muted">{doc.shortDescription}</p>
                  <p className="mt-4 text-caption text-muted">Last updated: {doc.lastUpdated}</p>
                  <span className="arrow-link mt-4">
                    <span className="link-u">Read</span>
                    <Arrow />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
};
