import { useParams } from "react-router-dom";
import { pageBanners, servicesData } from "../../../data/content";
import { PageIntro } from "../../Shared/CommonSections";
import { RelatedPages } from "../../Shared/RelatedPages";
import { ContentSection } from "../About/ContentSection";

// Service Component (Dynamic based on learner type)
export const ServicePage = () => {
  const { learnerType } = useParams<{ learnerType: string }>();
  const key = Object.keys(servicesData).find((k) => k === learnerType?.toLowerCase()) as keyof typeof servicesData | undefined;
  const service = key ? servicesData[key] : undefined;

  if (!service) {
    return <p className="section text-center text-h3">Service not found</p>;
  }

  const image = service.image;

  return (
    <>
      <PageIntro pageBannerInfo={pageBanners.services} />
      <section className="section" aria-labelledby="service-title">
        <div className="wrap">
          <h2 id="service-title" className="mb-12 text-h2 md:mb-16">
            {service.title}
          </h2>
          <ContentSection paragraph={service.description} index={1} image={image} alt={service.imageAlt} />
        </div>
      </section>
      <RelatedPages paths={["/about/methods", "/resources/faq", "/contact"]} />
    </>
  );
};
