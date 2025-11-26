// NavBar.js
import React, { useState, useEffect, useRef } from "react";
import "./Nav.css";

const NavBar = ({ theme, toggleTheme }) => {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Fetch current user info on mount
  useEffect(() => {
    fetch("/api/current-user")
      .then(res => res.json())
      .then(data => {
        if (data) setUser(data);
      });
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleMenu = () => setMenuOpen(!menuOpen);

  const handleLogout = () => {
    const csrfToken = document.querySelector('meta[name="csrf-token"]').content;

    fetch("/account/logout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRFToken": csrfToken,
      },
    }).then(() => {
      setUser(null);
      setMenuOpen(false);
    });
  };

  return (
    <header className={`site-header${user ? " has-avatar" : ""} ${theme === "dark" ? "dark-mode" : ""}`}>
      <div className="container">
        <h1 className="logo">Balance Bloom</h1>

        <nav>
          <ul className="menu">
            <li><a href="/">Home</a></li>

            <button
              id="moreOptions"
              className="nav__options"
              aria-haspopup="true"
              aria-expanded={menuOpen}
              aria-controls="moreMenu"
              aria-label="More options"
              onClick={toggleMenu}
            >
              ☰
            </button>

            <div
              id="moreMenu"
              className={`nav__menu${menuOpen ? " open" : ""}`}
              role="menu"
              ref={menuRef}
            >
              <a role="menuitem" href="/about">About</a>
              <a role="menuitem" href="/faq">FAQ</a>
              {user?.track_period_data && <a role="menuitem" href="/cycle">Cycle Tracker</a>}
              <a role="menuitem" href="/journal">Mood Journal</a>
              <a role="menuitem" href="/recipe" className="btn">🍴 Open Recipe App</a>
              <a role="menuitem" href="/settings">Settings</a>

              {user ? (
                <a
                  href="#"
                  className="nav-link"
                  role="menuitem"
                  onClick={handleLogout}
                >
                  Log out
                </a>
              ) : (
                <a role="menuitem" href="/login">Log In</a>
              )}
            </div>
          </ul>
        </nav>

        {user && (
          <a href="/account" className="header-avatar" aria-label="Account">
            <img
              src={user.avatar_url || "/static/img/account-placeholder-image.png"}
              alt="Account"
              width="36"
              height="36"
              onError={(e) => { e.target.src = "/static/img/account-placeholder-image.png"; }}
              loading="lazy"
            />
          </a>
        )}
      </div>
    </header>
  );
};

export default NavBar;
