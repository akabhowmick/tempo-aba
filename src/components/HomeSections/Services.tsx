import { content } from "../../data/content";
import { ServiceCard } from "./ServiceCard";
import { SectionHead } from "../Shared/CommonSections";

export const Services: React.FC = () => {
  return (
    <section className="section" aria-labelledby="services-title">
      <div className="wrap">
        <SectionHead no="01" label="Services" id="services-title" title={content.services.title} />
        <ul className="mt-14 grid gap-x-10 gap-y-16 md:mt-20 md:grid-cols-2 lg:grid-cols-3">
          {content.services.serviceList.map((service, i) => (
            <ServiceCard key={service.cardTitle} service={service} no={String(i + 1).padStart(2, "0")} />
          ))}
        </ul>
      </div>
    </section>
  );
};
