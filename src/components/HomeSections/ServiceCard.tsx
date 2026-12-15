import { Link } from "react-router-dom";
import { Arrow } from "../Shared/CommonSections";

interface ServiceCardProps {
  cardTitle: string;
  cardImage: string;
  cardLink: string;
}

/** One service: photo on top, title and an arrow below. The whole card is the link; only the title is text. */
export const ServiceCard = ({ service }: { service: ServiceCardProps }) => {
  const { cardTitle, cardImage, cardLink } = service;

  return (
    <li>
      <Link to={cardLink} onClick={() => window.scrollTo(0, 0)} className="group block h-full text-ink no-underline hover:text-ink">
        <div className="photo aspect-[4/3]">
          <img src={cardImage} alt="" loading="lazy" decoding="async" width={320} height={240} />
        </div>
        <div className="rule-strong mt-6 flex items-start justify-between gap-4 pt-6">
          <h3 className="text-h3">{cardTitle}</h3>
          <span className="mt-2 shrink-0 text-primary" aria-hidden="true">
            <Arrow />
          </span>
        </div>
      </Link>
    </li>
  );
};
