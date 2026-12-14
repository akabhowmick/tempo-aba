import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaExclamationCircle } from "react-icons/fa";
import { resolveRoute } from "../../seo/routes";

/** Thin arrow used inside buttons and text links. Decorative. */
export const Arrow = () => (
  <svg className="arrow" viewBox="0 0 18 10" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2">
    <path d="M0 5h16M12 1l4 4-4 4" />
  </svg>
);

/**
 * Small tracked label above a section title: "01 ── Services".
 * The number is decorative sequence, not data, so it is hidden from screen readers.
 */
export const NumLabel = ({ no, children }: { no: string; children?: ReactNode }) => (
  <p className="num-label">
    <span className="no" aria-hidden="true">
      {no}
    </span>
    <span className="dash" aria-hidden="true" />
    {children && <span>{children}</span>}
  </p>
);

/** Section heading block: numbered label, optional italic eyebrow, H2, optional lead. */
export const SectionHead = ({
  no,
  label,
  eyebrow,
  title,
  lead,
  id,
  className = "",
}: {
  no?: string;
  label?: string;
  eyebrow?: string;
  title: string;
  lead?: string;
  id?: string;
  className?: string;
}) => (
  <div className={className}>
    {no && <NumLabel no={no}>{label}</NumLabel>}
    {eyebrow && <p className={`eyebrow ${no ? "mt-8" : ""}`}>{eyebrow}</p>}
    <h2 id={id} className={`text-h2 ${eyebrow || no ? "mt-3" : ""}`}>
      {title}
    </h2>
    {lead && <p className="mt-6 max-w-[46ch] text-lead">{lead}</p>}
  </div>
);

interface PageBanner {
  title: string;
  subtitle: string;
  eyebrow?: string;
}

/** Pages that live under a real parent page. Names are strings already on the site (nav item, page title). */
const parentOf = (path: string): { name: string; path: string } | undefined =>
  path.startsWith("/about/members/")
    ? { name: "Who we are", path: "/about/members" }
    : path.startsWith("/legal/")
      ? { name: "Legal and Privacy Center", path: "/legal" }
      : undefined;

/** Intro band at the top of every inner page: breadcrumb, italic eyebrow, H1 (about 64px) and lead. */
export const PageIntro = ({ pageBannerInfo }: { pageBannerInfo: PageBanner }) => {
  const { title, subtitle, eyebrow } = pageBannerInfo;
  const { pathname } = useLocation();
  const route = resolveRoute(pathname);
  const parent = route ? parentOf(route.path) : undefined;
  const trail = route
    ? [{ name: "Home", path: "/" }, ...(parent ? [parent] : []), { name: title.trim(), path: route.path }]
    : [];
  return (
    <div className="page-intro">
      <div className="wrap">
        {trail.length > 1 && (
          <nav className="crumbs" aria-label="Breadcrumb">
            <ol>
              {trail.map((item, i) =>
                i === trail.length - 1 ? (
                  <li key={item.path}>
                    <span aria-current="page">{item.name}</span>
                  </li>
                ) : (
                  <li key={item.path}>
                    <Link to={item.path}>{item.name}</Link>
                  </li>
                ),
              )}
            </ol>
          </nav>
        )}
        {eyebrow && <p className={`eyebrow ${trail.length > 1 ? "mt-8" : ""}`}>{eyebrow}</p>}
        <h1 className={`text-h1 ${eyebrow ? "mt-3" : "mt-8"} max-w-[18ch]`}>{title.trim()}</h1>
        {subtitle && <p className="mt-6 max-w-[46ch] text-lead">{subtitle}</p>}
      </div>
    </div>
  );
};

/** Inline form error: icon + message, so the error never relies on color alone. */
export const FieldError = ({ id, children }: { id: string; children: ReactNode }) => (
  <p id={id} className="field-error" role="alert">
    <FaExclamationCircle aria-hidden="true" className="mt-1 shrink-0" />
    <span>{children}</span>
  </p>
);
