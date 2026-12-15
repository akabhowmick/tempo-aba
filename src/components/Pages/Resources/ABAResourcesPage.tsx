import { Link } from "react-router-dom";

// Import logos
import ideaLogo from "../../../assets/siteImages/resources/idea.png";
import iesLogo from "../../../assets/siteImages/resources/ies.png";
import bacbLogo from "../../../assets/siteImages/resources/bacb.png";
import naspLogo from "../../../assets/siteImages/resources/nasp.png";
import usdepLogo from "../../../assets/siteImages/resources/usdep.png";
import { ReviewedBy } from "../../Shared/ReviewedBy";
import { Arrow, PageIntro } from "../../Shared/CommonSections";
import { pageBanners } from "../../../data/content";

// Resource data
const resources = [
  {
    name: "Individuals with Disabilities Education Improvement Act",
    url: "http://idea.ed.gov",
    description:
      "This is the website for the most up-to-date information on the Individuals with Disabilities Education Improvement Act (IDEA).",
    logo: ideaLogo,
  },
  {
    name: "Institute of Education Sciences",
    url: "http://ies.ed.gov",
    description:
      "This website provides information about the Institute of Education Sciences (IES), a division of the U.S. Department of Education.",
    logo: iesLogo,
  },
  {
    name: "National Association of School Psychologists (NASP)",
    url: "http://www.nasponline.org",
    description:
      "This website provides information for students, families, and educators on the most recent developments in school psychology.",
    logo: naspLogo,
  },
  {
    name: "U.S. Department of Education",
    url: "https://www.ed.gov/",
    description:
      "This page provides news and information about the government’s educational initiatives, including standards and assessment.",
    logo: usdepLogo,
  },
  {
    name: "Behavior Analyst Certification Board (BACB)",
    url: "https://www.bacb.com/",
    description:
      "The BACB website provides essential information about certification, ethics, and professional standards in ABA.",
    logo: bacbLogo,
  },
];

export const ABAResourcesPage = () => {
  return (
    <>
      <PageIntro pageBannerInfo={pageBanners.abaResources} />
      <section className="section" aria-label="Helpful resources">
        <div className="wrap">
          <ul className="grid gap-x-12 md:grid-cols-2">
            {resources.map((resource) => (
              <li key={resource.name} className="rule-strong">
                <Link
                  to={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full flex-wrap gap-6 py-10 text-ink no-underline hover:text-ink"
                >
                  <div className="photo h-24 w-24 shrink-0 bg-white">
                    <img
                      src={resource.logo}
                      alt={`${resource.name} logo`}
                      loading="lazy"
                      decoding="async"
                      width={96}
                      height={96}
                      className="!object-contain p-2"
                    />
                  </div>
                  <div className="min-w-0 flex-1 basis-[12rem]">
                    <h2 className="text-h3">{resource.name}</h2>
                    <p className="mt-3 text-small text-muted">{resource.description}</p>
                    <span className="arrow-link mt-4">
                      <span className="sr-only">Visit website (opens in new tab)</span>
                      <Arrow />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <ReviewedBy name="TODO(reviewer name)" date="TODO(review date)" />
        </div>
      </section>
    </>
  );
};
