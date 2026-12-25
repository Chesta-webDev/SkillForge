import { useState } from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <nav className="sf-navbar">
      <div className="sf-navbar-container">

        {/* Logo */}
        <Link
          to="/"
          className="sf-logo"
          onClick={closeMenu}
        >
          <span className="sf-logo-icon">⚡</span>
          <span className="sf-logo-text">SkillForge</span>
        </Link>


        {/* Navigation */}
        <div className={`sf-nav-links ${menuOpen ? "active" : ""}`}>

          <Link
            to="/"
            onClick={closeMenu}
          >
            Home
          </Link>


          <Link
            to="/how-it-works"
            onClick={closeMenu}
          >
            How It Works
          </Link>


          <Link
            to="/features"
            onClick={closeMenu}
          >
            Features
          </Link>


          <Link
            to="/about"
            onClick={closeMenu}
          >
            About
          </Link>


          {/* Mobile Buttons */}
          <div className="sf-mobile-actions">

            <Link
              to="/login"
              className="sf-login-mobile"
              onClick={closeMenu}
            >
              Login
            </Link>


            <Link
              to="/signup"
              className="sf-journey-mobile"
              onClick={closeMenu}
            >
              Start Journey
              <span>→</span>
            </Link>

          </div>

        </div>


        {/* Desktop Actions */}
        <div className="sf-nav-actions">

          <Link
            to="/login"
            className="sf-login"
          >
            Login
          </Link>


          <Link
            to="/signup"
            className="sf-start-btn"
          >
            Start Journey
            <span>→</span>
          </Link>

        </div>


        {/* Hamburger */}
        <button
          className={`sf-menu-btn ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

      </div>
    </nav>
  );
}

export default Navbar;