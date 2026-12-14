import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { FaInstagram, FaTiktok } from "react-icons/fa";
import { content } from "../../data/content";

const INSTAGRAM_URL = "https://www.instagram.com/tempoaba?utm_source=qr";
const TIKTOK_URL = "https://www.tiktok.com/@tempo.aba";

const Chevron = () => (
  <svg className="chev" viewBox="0 0 10 10" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
    <path d="M1 3l4 4 4-4" />
  </svg>
);

/**
 * Site header. Three looks, all from the same markup:
 *  - home: absolute and transparent over the hero photo, white links, outlined contact button
 *  - inner pages: sticky, page color at 94% with an 8px blur, ink links, hairline underneath
 *  - mobile menu open (any page): solid ivory with ink text
 * Breakpoint is CSS (lg), not JS, so the prerendered HTML matches on every screen size.
 */
export const Header = () => {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [openSub, setOpenSub] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  // Close menus after navigating.
  useEffect(() => {
    setMenuOpen(false);
    setOpenSub(null);
  }, [pathname]);

  // Escape closes whatever is open; a click outside the desktop nav closes its dropdown.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenSub(null);
      setMenuOpen(false);
    };
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenSub(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, []);

  const go = () => window.scrollTo(0, 0);
  const isCurrent = (path?: string) => (path && pathname.replace(/\/$/, "") === path ? ("page" as const) : undefined);
  const sectionActive = (item: (typeof content.header.navItems)[number]) =>
    !!item.submenu?.some((s) => pathname.startsWith(s.path));

  const headerClass = ["site-header", isHome ? "site-header--hero" : "", menuOpen ? "site-header--open" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <header className={headerClass}>
        <div className="wrap header-row">
          <Link to="/" className="wordmark" aria-label={content.header.logoAlt} onClick={go}>
            <img src={content.header.siteLogo2} alt="" width={40} height={40} />
            <span className="name">TEMPO ABA</span>
          </Link>

          {/* Desktop */}
          <nav ref={navRef} className="hidden items-center gap-5 lg:flex xl:gap-8" aria-label="Main navigation">
            {content.header.navItems.map((item) =>
              item.submenu ? (
                <div
                  key={item.name}
                  className="relative"
                  onMouseEnter={() => setOpenSub(item.name)}
                  onMouseLeave={() => setOpenSub(null)}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenSub(null);
                  }}
                >
                  <button
                    type="button"
                    className="nav-link"
                    aria-expanded={openSub === item.name}
                    aria-controls={`menu-${item.name.replace(/\W+/g, "-")}`}
                    onClick={() => setOpenSub(openSub === item.name ? null : item.name)}
                  >
                    <span className="link-u" style={sectionActive(item) ? { textDecorationColor: "currentColor" } : undefined}>
                      {item.name}
                    </span>
                    <Chevron />
                  </button>
                  {openSub === item.name && (
                    <ul className="dropdown" id={`menu-${item.name.replace(/\W+/g, "-")}`}>
                      {item.submenu.map((sub) => (
                        <li key={sub.name}>
                          <Link to={sub.path} aria-current={isCurrent(sub.path)} onClick={go}>
                            {sub.name.trim()}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <Link key={item.name} to={item.path} className="nav-link" aria-current={isCurrent(item.path)} onClick={go}>
                  <span className="link-u">{item.name}</span>
                </Link>
              ),
            )}
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Visit TEMPO ABA on Instagram" className="icon-btn">
              <FaInstagram size={20} aria-hidden="true" />
            </a>
            <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Visit TEMPO ABA on TikTok" className="icon-btn -ml-4">
              <FaTiktok size={19} aria-hidden="true" />
            </a>
            <Link to="/contact" className="btn btn-header" onClick={go}>
              Contact Us
            </Link>
          </nav>

          {/* Mobile menu button */}
          <div className="lg:hidden">
            <button
              type="button"
              id="menu"
              className="icon-btn"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? (
                <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M2 2l16 16M18 2L2 18" stroke="currentColor" strokeWidth="1.2" fill="none" />
                </svg>
              ) : (
                <svg width="26" height="14" viewBox="0 0 26 14" aria-hidden="true">
                  <path d="M0 1h26M8 13h18" stroke="currentColor" strokeWidth="1.2" fill="none" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div id="mobile-menu" className="mobile-menu lg:hidden">
            <ul>
              {content.header.navItems.map((item, i) => {
                const no = String(i + 1).padStart(2, "0");
                if (!item.submenu) {
                  return (
                    <li key={item.name}>
                      <Link to={item.path} className="item" aria-current={isCurrent(item.path)} onClick={go}>
                        <span className="no" aria-hidden="true">{no}</span>
                        <span>{item.name}</span>
                      </Link>
                    </li>
                  );
                }
                const open = openSub === item.name;
                return (
                  <li key={item.name}>
                    <button
                      type="button"
                      className="item"
                      aria-expanded={open}
                      aria-controls={`m-${item.name.replace(/\W+/g, "-")}`}
                      onClick={() => setOpenSub(open ? null : item.name)}
                    >
                      <span className="no" aria-hidden="true">{no}</span>
                      <span className="flex-1">{item.name}</span>
                      <span className={`self-center transition-transform ${open ? "rotate-180" : ""}`}>
                        <Chevron />
                      </span>
                    </button>
                    {open && (
                      <ul className="sub pb-3" id={`m-${item.name.replace(/\W+/g, "-")}`}>
                        {item.submenu.map((sub) => (
                          <li key={sub.name} className="!border-0">
                            <Link to={sub.path} aria-current={isCurrent(sub.path)} onClick={go}>
                              {sub.name.trim()}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="mt-6 flex items-center gap-4">
              <Link to="/contact" className="btn btn-primary" onClick={go}>
                Contact Us
              </Link>
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Visit TEMPO ABA on Instagram" className="icon-btn text-ink">
                <FaInstagram size={22} aria-hidden="true" />
              </a>
              <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Visit TEMPO ABA on TikTok" className="icon-btn text-ink">
                <FaTiktok size={21} aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </header>

      <main id="main-content">
        <Outlet />
      </main>
    </>
  );
};
