import { useState } from "react";
import { AppBar, Toolbar, Button, IconButton } from "@mui/material";
import { Link, Outlet } from "react-router-dom";
import { FaBars, FaTimes, FaChevronDown, FaChevronUp, FaInstagram, FaTiktok } from "react-icons/fa";

const INSTAGRAM_URL = "https://www.instagram.com/tempoaba?utm_source=qr";
const TIKTOK_URL = "https://www.tiktok.com/@tempo.aba";
import { content } from "../../data/content";
import { commonStyles } from "./CommonStyles";

export const Header = () => {
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setDropdownOpen] = useState<string | null>(null);

  const handleKeyDown = (e: React.KeyboardEvent, itemName: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setDropdownOpen(isDropdownOpen === itemName ? null : itemName);
    } else if (e.key === "Escape") {
      setDropdownOpen(null);
    }
  };

  const toggleMobileMenu = () => setMobileMenuOpen(!isMobileMenuOpen);

  return (
    <>
      <header className="on-dark sticky top-0 z-50 bg-primary">
        <AppBar position="sticky" id="app-bar" className="z-50">
          <Toolbar className="flex justify-between bg-primary p-2">
            {/* Logo */}
            <Link
              to="/"
              className="flex gap-1 items-center"
              onClick={() => {
                window.scrollTo(0, 0); // Scroll to top
              }}
            >
              <img
                src={content.header.siteLogo2}
                className="rounded-md w-12"
                alt={content.header.logoAlt}
                width={48}
                height={64}
              />
            </Link>

            {/* Desktop Menu */}
            <nav className="hidden md:flex space-x-4" aria-label="Main navigation">
              {content.header.navItems.map((item) =>
                item.submenu ? (
                  <div
                    key={item.name}
                    className="relative group"
                    onMouseEnter={() => setDropdownOpen(item.name)}
                    onMouseLeave={() => setDropdownOpen(null)}
                  >
                    {/* Parent Menu Button */}
                    <Button
                      color="inherit"
                      className="relative z-50 group-hover:text-white flex items-center"
                      aria-expanded={isDropdownOpen === item.name}
                      aria-haspopup="true"
                      onKeyDown={(e) => handleKeyDown(e, item.name)}
                    >
                      {item.name}
                      <span className="ml-2">
                        <FaChevronDown
                          className={`transition-transform duration-300 ${
                            isDropdownOpen === item.name ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </span>
                    </Button>

                    {/* Submenu */}
                    <div
                      className={`w-max absolute left-0 bg-primary text-white shadow-lg rounded-md z-50 transition-opacity duration-300 ${
                        isDropdownOpen === item.name ? "opacity-100 visible" : "opacity-0 invisible"
                      }`}
                      role="menu"
                      aria-label={`${item.name} submenu`}
                    >
                      <div className="hover:group">
                        {item.submenu.map((subitem) => (
                          <Link
                            to={subitem.path}
                            key={subitem.name}
                            className={`block px-4 py-2 rounded-md hover:bg-primary-hover`}
                            onClick={() => {
                              window.scrollTo(0, 0); // Scroll to top
                            }}
                          >
                            {subitem.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <Link
                    to={item.path}
                    key={item.name}
                    onClick={() => {
                      window.scrollTo(0, 0); // Scroll to top
                    }}
                  >
                    <Button color="inherit">{item.name}</Button>
                  </Link>
                ),
              )}
            </nav>

            {/* CSS breakpoint (not JS) so server-rendered HTML matches on every screen size */}
            <div className="hidden md:flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit TEMPO ABA on Instagram"
                    className="text-on-dark hover:text-on-dark-soft"
                  >
                    <FaInstagram size={20} />
                  </a>
                  <a
                    href={TIKTOK_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit TEMPO ABA on TikTok"
                    className="text-on-dark hover:text-on-dark-soft"
                  >
                    <FaTiktok size={20} />
                  </a>
                </div>
                <Link
                  to="/contact"
                  onClick={() => {
                    window.scrollTo(0, 0); // Scroll to top
                  }}
                >
                  <Button color="inherit" className={commonStyles.ctaButton}>
                    Contact Us
                  </Button>
                </Link>
              </div>

            {/* Mobile Menu Icon - Only for smaller screens */}
            <div className="md:hidden">
              <IconButton
                edge="end"
                color="inherit"
                id="menu"
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMobileMenuOpen}
                onClick={toggleMobileMenu}
              >
                {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
              </IconButton>
            </div>
          </Toolbar>
        </AppBar>

        {/* Mobile Menu */}
        <div className={`${isMobileMenuOpen ? "block" : "hidden"} bg-primary p-4 md:hidden`}>
          {content.header.navItems.map((item) =>
            item.submenu ? (
              <div key={item.name}>
                <button
                  className="text-white w-full text-left py-2 flex justify-between items-center"
                  onClick={() => setDropdownOpen(isDropdownOpen === item.name ? null : item.name)}
                >
                  {item.name}
                  {/* Chevron icon for mobile */}
                  <span className="ml-2">
                    {isDropdownOpen === item.name ? <FaChevronUp /> : <FaChevronDown />}
                  </span>
                </button>
                {isDropdownOpen === item.name && (
                  <div className="pl-4">
                    {item.submenu.map((subitem) => (
                      <Link
                        to={subitem.path}
                        key={subitem.name}
                        className="block text-white py-2"
                        onClick={() => {
                          setMobileMenuOpen(false); // Close mobile menu
                          window.scrollTo(0, 0); // Scroll to top
                        }}
                      >
                        {subitem.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link
                to={item.path}
                key={item.name}
                className="block text-white py-2"
                onClick={() => {
                  setMobileMenuOpen(false); // Close mobile menu
                  window.scrollTo(0, 0); // Scroll to top
                }}
              >
                {item.name}
              </Link>
            ),
          )}
          <Link
            to="/contact"
            className="block text-white py-2"
            onClick={() => {
              setMobileMenuOpen(false); // Close mobile menu
              window.scrollTo(0, 0); // Scroll to top
            }}
          >
            Contact Us
          </Link>
          <div className="flex items-center gap-4 py-2">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit TEMPO ABA on Instagram"
              className="text-on-dark hover:text-on-dark-soft"
            >
              <FaInstagram size={22} />
            </a>
            <a
              href={TIKTOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit TEMPO ABA on TikTok"
              className="text-on-dark hover:text-on-dark-soft"
            >
              <FaTiktok size={22} />
            </a>
          </div>
        </div>
      </header>

      <main id="main-content">
        <Outlet />
      </main>
    </>
  );
};
