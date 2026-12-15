import { Link } from "react-router-dom";
import { content } from "../../data/content";
import { Arrow } from "../Shared/CommonSections";

/**
 * Home hero: full-height photo under a forest tint (--overlay-hero in tokens.css), white text anchored
 * bottom-left. The header sits transparent on top of it (see .site-header--hero).
 */
export const Hero = () => {
  return (
    <section className="hero on-dark" aria-labelledby="hero-title">
      {/* Real <img> in the prerendered HTML (not a CSS background) so the preload scanner finds it at once, with fetchpriority high and never lazy.
          A separate <link rel="preload" media="..."> pair was removed: on a phone it also fetched the 150 KB desktop photo. */}
      <picture id="hero-image" className="absolute inset-0 block">
        <source media="(max-width: 767px)" srcSet={content.hero.heroMobileImage} />
        <img
          src={content.hero.heroImage}
          alt=""
          role="presentation"
          width={2000}
          height={1333}
          loading="eager"
          decoding="async"
          {...{ fetchpriority: "high" }}
          className="h-full w-full object-cover object-center"
        />
      </picture>
      <div className="hero-tint" aria-hidden="true" />

      <div className="wrap relative w-full pb-20 md:pb-24">
        <h1 id="hero-title" className="fade-up" style={{ animationDelay: ".15s" }}>
          Discover your TEMPO
        </h1>
        <p className="hero-lead fade-up mt-6" style={{ animationDelay: ".3s" }}>
          Connect with us, at TEMPO ABA, where we celebrate everyone's unique rhythm.
        </p>
        <div className="fade-up mt-9 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: ".45s" }}>
          <Link to="/about/methods" className="btn btn-primary">
            Learn More About Us!
            <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
};
