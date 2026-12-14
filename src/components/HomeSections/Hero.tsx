import { Head } from "vite-react-ssg";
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
      {/* The hero photo is the Largest Contentful Paint element: fetch it early, once per breakpoint */}
      <Head>
        <link rel="preload" as="image" href={content.hero.heroMobileImage} media="(max-width: 767px)" fetchPriority="high" />
        <link rel="preload" as="image" href={content.hero.heroImage} media="(min-width: 768px)" fetchPriority="high" />
      </Head>

      {/* Real <img> (not a CSS background) so it can be prioritized; never lazy-loaded */}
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

      <div className="wrap relative w-full pb-20 pt-40 md:pb-24">
        <p className="eyebrow-caps fade-up uppercase">ABA therapy · New York</p>
        <h1 id="hero-title" className="fade-up mt-5" style={{ animationDelay: ".15s" }}>
          Discover your TEMPO
        </h1>
        <p className="hero-lead fade-up mt-6" style={{ animationDelay: ".3s" }}>
          Connect with us, at TEMPO ABA, where we celebrate everyone's unique rhythm.
        </p>
        <div className="fade-up mt-9 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: ".45s" }}>
          <Link
            to="/about/methods"
            aria-label="Learn more about TEMPO ABA's methods and approach"
            className="btn btn-primary"
          >
            Learn More About Us!
            <Arrow />
          </Link>
          <Link to="/contact" className="btn btn-outline">
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
};
