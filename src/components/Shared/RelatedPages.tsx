import { Link } from "react-router-dom";
import { staticRoutes } from "../../seo/routes";
import { Arrow } from "./CommonSections";

/** "Related pages" band (ivory). Link text comes from each page's existing title in the route registry. */
export const RelatedPages = ({ paths }: { paths: string[] }) => {
  const items = paths.filter((p) => staticRoutes[p]);
  if (!items.length) return null;
  return (
    <nav aria-labelledby="related-pages-heading" className="section section--ivory section--tight">
      <div className="wrap wrap-narrow">
        <h2 id="related-pages-heading" className="text-h3">
          Related pages
        </h2>
        <ul className="mt-6">
          {items.map((path) => (
            <li key={path} className="rule">
              <Link to={path} onClick={() => window.scrollTo(0, 0)} className="arrow-link flex justify-between py-4 !text-body">
                <span className="link-u">{staticRoutes[path].title}</span>
                <Arrow />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};
