import React from "react";
import { Link } from "react-router-dom";
import { SITE_CONFIG } from "../config/siteConfig";
import { sanitizeExternalUrl } from "../utils/wlValidation";

export function Navbar() {
  const safeXUrl = sanitizeExternalUrl(SITE_CONFIG.xProfileUrl);

  return (
    <nav className="site-nav">
      <Link className="brand" to="/">
        <img
          className="mark"
          src="/logo-black.jpg"
          alt="Bull Sheet Society logo"
          width="46"
          height="46"
        />
        <span>
          BULL SHEET
          <br />
          SOCIETY.
        </span>
      </Link>

      <div className="navlinks">
        <Link className="hide-mobile" to="/#departments">
          THE OFFICE
        </Link>
        <a href={safeXUrl} target="_blank" rel="noopener noreferrer">
          𝕏 SOCIAL
        </a>
        <Link className="navbtn" to="/wl/">
          Apply now ↗
        </Link>
      </div>
    </nav>
  );
}

export function Footer() {
  const safeXUrl = sanitizeExternalUrl(SITE_CONFIG.xProfileUrl);

  return (
    <footer>
      <span>© 2026 BULL SHEET SOCIETY.</span>
      <a href={safeXUrl} target="_blank" rel="noopener noreferrer">
        FOLLOW US ON 𝕏 ↗
      </a>
    </footer>
  );
}
