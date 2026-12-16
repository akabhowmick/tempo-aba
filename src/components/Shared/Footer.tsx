import { FaInstagram, FaTiktok } from "react-icons/fa";
import { content } from "../../data/content";

const INSTAGRAM_URL = "https://www.instagram.com/tempoaba?utm_source=qr";
const TIKTOK_URL = "https://www.tiktok.com/@tempo.aba";

const columns = [
  {
    title: "Company",
    links: [
      { href: "/about/members", text: "Who we are" },
      { href: "/about/mission", text: "Our Mission" },
      { href: "/about/methods", text: "Approach and Process" },
      { href: "/about/abaandautism", text: "About ABA and autism" },
    ],
  },
  {
    title: "Services",
    links: [
      { href: "/services/home", text: "Home Based ABA" },
      { href: "/services/school", text: "In-School Consultation" },
      { href: "/services/community", text: "Community Based ABA" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/resources/insurance", text: "Insurance" },
      { href: "/resources/faq", text: "FAQ" },
      { href: "/contact", text: "Contact" },
      { href: "/resources/aba", text: "ABA Resources" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/legal", text: "Legal and Privacy Center" },
      { href: "/legal/privacy-policy", text: "Privacy Policy" },
      { href: "/legal/notice-of-privacy-practices", text: "Notice of Privacy Practices" },
      { href: "/legal/accessibility", text: "Accessibility" },
    ],
  },
];

/** Forest footer with ivory text. Every text color here is solid: no opacity or dimming on labels. */
export const Footer = () => (
  <footer className="site-footer py-20 md:py-28">
    <div className="wrap">
      <div className="foot-grid">
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="foot-title">{col.title}</h2>
            <ul className="mt-4 text-small">
              {col.links.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.text}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <hr className="mb-10 mt-16" />

      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 md:justify-between">
        <a href="/" className="wordmark" aria-label="TEMPO ABA home">
          <img src={content.header.siteLogo2} alt="" width={40} height={40} loading="lazy" decoding="async" />
          <span className="name">TEMPO ABA</span>
        </a>
        <p className="text-center text-small">
          © Copyright 2026, TEMPO ABA. Site made by{" "}
          <a href="http://akashbhowmick.com" className="underline underline-offset-4">
            AKA Code
          </a>
        </p>
        <div className="flex items-center gap-2">
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Visit TEMPO ABA on Instagram (opens in new tab)" className="inline-flex h-11 w-11 items-center justify-center">
            <FaInstagram size={22} aria-hidden="true" />
          </a>
          <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Visit TEMPO ABA on TikTok (opens in new tab)" className="inline-flex h-11 w-11 items-center justify-center">
            <FaTiktok size={21} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  </footer>
);
