import { Link } from "react-router-dom";
import { content } from "../../data/content";
import { NumLabel } from "../Shared/CommonSections";

type Card = { image: { alt: string; src: string; width: number; height: number }; text: { title: string; description: string; buttonText: string; link: string } };

const Photo = ({ image }: Pick<Card, "image">) => (
  <div className="photo aspect-[4/3]">
    <img alt={image.alt} loading="lazy" decoding="async" width={image.width} height={image.height} src={image.src} />
  </div>
);

/** Resource Links: ivory band, photo left, text right. */
export const ResourceLinks = () => {
  const card: Card = { image: content.resources.image1, text: content.resources.text1 };
  return (
    <section className="section section--ivory" aria-labelledby="resource-links-title">
      <div className="wrap">
        <NumLabel no="02" />
        <div className="mt-12 grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <Photo image={card.image} />
          <div>
            <h2 id="resource-links-title" className="text-h2">{card.text.title}</h2>
            <p className="mt-6 text-lead">{card.text.description}</p>
            <div className="mt-8">
              <Link to={card.text.link} className="btn btn-primary" onClick={() => window.scrollTo(0, 0)}>
                {card.text.buttonText}
                <span className="sr-only"> about {card.text.title}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/** Our process: the one dark brand band on the page (the hero and the footer are the other forest blocks). */
export const ProcessBand = () => {
  const card: Card = { image: content.resources.image2, text: content.resources.text2 };
  return (
    <section className="section section--forest on-dark" aria-labelledby="process-title">
      <div className="wrap grid items-center gap-10 md:grid-cols-2 md:gap-16">
        <div className="md:order-2">
          <div className="photo aspect-[4/3]">
            <img alt={card.image.alt} loading="lazy" decoding="async" width={card.image.width} height={card.image.height} src={card.image.src} className="h-full w-full object-cover" />
          </div>
        </div>
        <div className="md:order-1">
          <h2 id="process-title" className="text-h2">{card.text.title}</h2>
          <p className="mt-6 text-lead">{card.text.description}</p>
          <div className="mt-8">
            <Link to={card.text.link} className="btn btn-primary" onClick={() => window.scrollTo(0, 0)}>
              {card.text.buttonText}
              <span className="sr-only"> about {card.text.title}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
