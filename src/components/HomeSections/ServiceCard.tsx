import { Link } from "react-router-dom";
import { Arrow } from "../Shared/CommonSections";

interface ServiceCardProps {
  cardTitle: string;
  cardImage: string;
  cardDescription: string;
  cardLink: string;
}

/** One service: photo on top, numbered title and short description below. The whole card is the link. */
export const ServiceCard = ({ service, no }: { service: ServiceCardProps; no: string }) => {
  const { cardTitle, cardImage, cardDescription, cardLink } = service;

  return (
    <li>
      <Link to={cardLink} onClick={() => window.scrollTo(0, 0)} className="group block h-full text-ink no-underline hover:text-ink">
        <div className="photo aspect-[4/3]">
          <img src={cardImage} alt="" loading="lazy" decoding="async" width={320} height={240} />
        </div>
        <div className="rule-strong mt-6 flex gap-4 pt-6">
          <span className="font-display text-[1.75rem] italic leading-none text-accent" aria-hidden="true">
            {no}
          </span>
          <div>
            <h3 className="text-h3">{cardTitle}</h3>
            <p className="mt-3 text-small text-muted">{cardDescription}</p>
            <span className="arrow-link mt-4">
              <span className="link-u">Learn more</span>
              <Arrow />
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
};
