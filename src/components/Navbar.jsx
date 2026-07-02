import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import Avatar from './Avatar.jsx';
import Dropdown from './Dropdown.jsx';
import { useTheme } from '../theme/useTheme.js';
import {
  isAuthenticated,
  getCurrentUserRole,
  getCurrentUsername,
  logout,
} from '../utils/index.js';

/* ───────────────────────────────────────────
   Inline SVG icons
   ─────────────────────────────────────────── */

/**
 * Sun icon for the light-mode toggle.
 *
 * @returns {JSX.Element}
 */
function SunIcon() {
  return (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}

/**
 * Moon icon for the dark-mode toggle.
 *
 * @returns {JSX.Element}
 */
function MoonIcon() {
  return (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

/**
 * Three-line hamburger icon for the mobile menu toggle.
 *
 * @returns {JSX.Element}
 */
function HamburgerIcon() {
  return (
    <svg
      className="w-6 h-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

/**
 * X icon for closing the mobile menu.
 *
 * @returns {JSX.Element}
 */
function CloseIcon() {
  return (
    <svg
      className="w-6 h-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/**
 * Log-out icon for the dropdown menu.
 *
 * @returns {JSX.Element}
 */
function LogoutIcon() {
  return (
    <svg
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

/* ───────────────────────────────────────────
   Navbar
   ─────────────────────────────────────────── */

/**
 * Navbar — responsive, sticky glass header with role-based navigation.
 *
 * Desktop: logo left, nav links + theme toggle + user area right.
 * Mobile: logo left, hamburger right; toggles an off-canvas sidebar
 * with the same links.
 *
 * @returns {JSX.Element}
 */
export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const authenticated = isAuthenticated();
  const role = getCurrentUserRole();
  const username = getCurrentUsername();

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  /**
   * Log out, close mobile menu, and navigate to landing.
   */
  const handleLogout = useCallback(() => {
    logout();
    closeMobile();
    navigate('/');
  }, [closeMobile, navigate]);

  /* ── Dropdown items for authenticated user ── */
  const userMenuItems = [
    {
      label: 'Logout',
      icon: <LogoutIcon />,
      onClick: handleLogout,
      danger: true,
    },
  ];

  /* ── Shared nav link classes ── */
  const linkClass =
    'text-sm font-medium text-muted hover:text-foreground transition-colors';
  const linkClassMobile =
    'block w-full text-left px-4 py-3 text-base font-medium text-foreground hover:bg-surface rounded-lg transition-colors';

  return (
    <>
      {/* ── Header bar ── */}
      <header
        className="
          fixed top-0 inset-x-0 z-50
          bg-surface-raised/80 backdrop-blur-xl
          border-b border-border
        "
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* ── Logo ── */}
            <Link
              to="/"
              className="
                font-bold text-xl
                bg-gradient-to-r from-primary-500 to-secondary-400
                bg-clip-text text-transparent
              "
            >
              WriteSpace
            </Link>

            {/* ── Desktop nav (right side) ── */}
            <nav
              aria-label="Main navigation"
              className="hidden lg:flex items-center gap-4"
            >
              {authenticated ? (
                <>
                  <Link to="/blogs" className={linkClass}>
                    Blogs
                  </Link>

                  {role === 'admin' && (
                    <>
                      <Link to="/admin" className={linkClass}>
                        Dashboard
                      </Link>
                      <Link to="/users" className={linkClass}>
                        Users
                      </Link>
                    </>
                  )}

                  {/* Theme toggle */}
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="
                      p-2 rounded-lg text-muted
                      hover:text-foreground hover:bg-surface
                      transition-colors
                    "
                    aria-label={
                      theme === 'dark'
                        ? 'Switch to light mode'
                        : 'Switch to dark mode'
                    }
                  >
                    {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
                  </button>

                  {/* User area */}
                  <Dropdown
                    align="right"
                    items={userMenuItems}
                    trigger={
                      <span className="flex items-center gap-2">
                        <Avatar role={role || 'user'} size="sm" />
                        <span className="text-sm font-medium text-foreground">
                          {username || 'User'}
                        </span>
                      </span>
                    }
                  />
                </>
              ) : (
                <>
                  {/* Theme toggle for guests */}
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="
                      p-2 rounded-lg text-muted
                      hover:text-foreground hover:bg-surface
                      transition-colors
                    "
                    aria-label={
                      theme === 'dark'
                        ? 'Switch to light mode'
                        : 'Switch to dark mode'
                    }
                  >
                    {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
                  </button>

                  <Link
                    to="/login"
                    className="
                      inline-flex items-center px-4 py-2
                      text-sm font-medium text-foreground
                      hover:text-primary transition-colors
                    "
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    className="
                      inline-flex items-center px-5 py-2
                      text-sm font-semibold text-white
                      bg-gradient-to-r from-primary-600 to-secondary-500
                      rounded-full shadow-lg
                      hover:shadow-xl hover:-translate-y-0.5
                      transition-all duration-200
                    "
                  >
                    Get Started
                  </Link>
                </>
              )}
            </nav>

            {/* ── Mobile hamburger ── */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="
                lg:hidden p-2 rounded-lg
                text-muted hover:text-foreground hover:bg-surface
                transition-colors
              "
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <CloseIcon /> : <HamburgerIcon />}
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile off-canvas overlay ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}

      {/* ── Mobile off-canvas sidebar ── */}
      <aside
        className={`
          fixed top-0 right-0 z-50
          h-full w-72
          bg-surface-raised/95 backdrop-blur-xl
          border-l border-border
          transform transition-transform duration-300 ease-out
          lg:hidden
          ${mobileOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
        aria-label="Mobile navigation"
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-border">
          <span
            className="
              font-bold text-lg
              bg-gradient-to-r from-primary-500 to-secondary-400
              bg-clip-text text-transparent
            "
          >
            WriteSpace
          </span>
          <button
            type="button"
            onClick={closeMobile}
            className="
              p-2 rounded-lg text-muted
              hover:text-foreground hover:bg-surface
              transition-colors
            "
            aria-label="Close menu"
          >
            <CloseIcon />
          </button>
        </div>

        <nav aria-label="Mobile navigation" className="flex flex-col p-4 gap-1">
          {authenticated ? (
            <>
              <Link to="/blogs" onClick={closeMobile} className={linkClassMobile}>
                Blogs
              </Link>

              {role === 'admin' && (
                <>
                  <Link to="/admin" onClick={closeMobile} className={linkClassMobile}>
                    Dashboard
                  </Link>
                  <Link to="/users" onClick={closeMobile} className={linkClassMobile}>
                    Users
                  </Link>
                </>
              )}

              <hr className="my-2 border-border" />

              {/* Mobile user info */}
              <div className="flex items-center gap-3 px-4 py-2">
                <Avatar role={role || 'user'} size="sm" />
                <span className="text-sm font-medium text-foreground">
                  {username || 'User'}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="
                  block w-full text-left px-4 py-3
                  text-base font-medium text-red-400
                  hover:bg-surface rounded-lg transition-colors
                "
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMobile} className={linkClassMobile}>
                Login
              </Link>
              <Link
                to="/register"
                onClick={closeMobile}
                className="
                  block w-full text-center px-5 py-3 mt-2
                  text-base font-semibold text-white
                  bg-gradient-to-r from-primary-600 to-secondary-500
                  rounded-full shadow-lg
                "
              >
                Get Started
              </Link>
            </>
          )}

          <hr className="my-2 border-border" />

          {/* Mobile theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="
              flex items-center gap-3 w-full px-4 py-3
              text-base font-medium text-foreground
              hover:bg-surface rounded-lg transition-colors
            "
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            <span>
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </span>
          </button>
        </nav>
      </aside>
    </>
  );
}

Navbar.propTypes = {};
