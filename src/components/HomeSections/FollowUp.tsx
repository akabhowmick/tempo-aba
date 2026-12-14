import { Link } from "react-router-dom";
import { content } from "../../data/content";
import { NumLabel } from "../Shared/CommonSections";

export const FollowUp = () => {
  const resourceCards = [
    { image: content.resources.image1, text: content.resources.text1 },
    { image: content.resources.image2, text: content.resources.text2 },
  ];

  return (
    <section className="section section--ivory" aria-label="Resources and our process">
      <div className="wrap">
        <NumLabel no="02">Learn more</NumLabel>
        <div className="mt-12 grid gap-14 md:grid-cols-2 md:gap-16">
          {resourceCards.map((card) => (
            <div key={card.text.title} className="flex h-full flex-col">
              <div className="photo aspect-[4/3]">
                <img
                  alt={card.image.alt}
                  loading="lazy"
                  decoding="async"
                  width={card.image.width}
                  height={card.image.height}
                  src={card.image.src}
                />
              </div>
              <div className="rule-strong mt-8 flex flex-1 flex-col pt-8">
                <h2 className="text-h3">{card.text.title}</h2>
                <p className="mt-4 flex-1 text-body">{card.text.description}</p>
                <div className="mt-8">
                  <Link to={card.text.link} className="btn btn-outline" onClick={() => window.scrollTo(0, 0)}>
                    {card.text.buttonText}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
