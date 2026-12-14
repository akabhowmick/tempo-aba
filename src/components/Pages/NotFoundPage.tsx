import { Link } from "react-router-dom";
import { PageIntro } from "../Shared/CommonSections";

export const NotFoundPage = () => (
  <>
    <PageIntro pageBannerInfo={{ eyebrow: "404", title: "Page not found", subtitle: "" }} />
    <section className="section" aria-label="Page not found">
      <div className="wrap wrap-narrow">
        <p className="lead">
          Sorry, we couldn't find the page you were looking for. It may have moved, or the address may be
          mistyped.
        </p>
        <Link to="/" className="btn btn-primary mt-10">
          Back to the homepage
        </Link>
      </div>
    </section>
  </>
);
