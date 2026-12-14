import { Link } from "react-router-dom";
import { content } from "../../data/content";
import { Arrow } from "../Shared/CommonSections";

/** The one dark brand band on the home page (the hero and the footer are the other two forest blocks). */
export const BrandBand = () => (
  <section className="section section--forest section--tight" aria-labelledby="band-title">
    <div className="wrap grid items-end gap-10 md:grid-cols-12">
      <div className="md:col-span-8">
        <p className="eyebrow">Discover your TEMPO</p>
        <h2 id="band-title" className="mt-3 max-w-[22ch] text-h2">
          {content.footer.text}
        </h2>
      </div>
      <div className="md:col-span-4 md:justify-self-end">
        <Link to="/contact" className="btn btn-primary" onClick={() => window.scrollTo(0, 0)}>
          Contact Us
          <Arrow />
        </Link>
      </div>
    </div>
  </section>
);
