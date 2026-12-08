import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Monitor, Moon, Search, Sun, X } from 'lucide-react';
import { useAppState, type ThemePreference } from '../../context/AppStateContext';

const THEME_OPTIONS: { value: ThemePreference; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
];

export function SiteHeader() {
  const { theme, setTheme, toggleTheme, storageWarning } = useAppState();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname, hash } = useLocation();

  const isCategoriesActive = (pathname === '/' && hash === '#categories') || pathname.startsWith('/category/');

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-md focus:bg-[var(--accent-primary)] focus:text-[var(--accent-primary-ink)] focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--canvas)]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Single text-based brand wordmark */}
          <Link
            to="/"
            className="text-xl font-semibold tracking-tight text-[var(--ink-primary)] whitespace-nowrap shrink-0"
          >
            Wafflekit
          </Link>

          {/* Zone 2: Minimal single-line editorial navigation */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-4 lg:gap-7">
            <NavLink
              to="/tools"
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                  isActive
                    ? 'text-[var(--ink-primary)] border-[var(--accent-primary)]'
                    : 'text-[var(--ink-secondary)] border-transparent hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                }`
              }
            >
              Tools
            </NavLink>

            <Link
              to="/#categories"
              className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                isCategoriesActive
                  ? 'text-[var(--ink-primary)] border-[var(--accent-primary)]'
                  : 'text-[var(--ink-secondary)] border-transparent hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              Categories
            </Link>

            <NavLink
              to="/favorites"
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                  isActive
                    ? 'text-[var(--ink-primary)] border-[var(--accent-primary)]'
                    : 'text-[var(--ink-secondary)] border-transparent hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                }`
              }
            >
              Favorites
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                  isActive
                    ? 'text-[var(--ink-primary)] border-[var(--accent-primary)]'
                    : 'text-[var(--ink-secondary)] border-transparent hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                }`
              }
            >
              About
            </NavLink>

            <Link
              to="/tools?focus=search"
              aria-label="Search all tools"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[var(--border-strong)] transition-colors"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Search</span>
            </Link>
          </nav>

          {/* Zone 3: Theme Switch (Light / Dark / System) + Mobile Menu Button */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Theme preference"
              className="hidden sm:inline-flex items-center p-0.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)]"
            >
              {THEME_OPTIONS.map(({ value, label, Icon }) => {
                const active = theme === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setTheme(value)}
                    aria-pressed={active}
                    aria-label={`${label} theme`}
                    className={`inline-flex items-center gap-1.5 px-2 lg:px-2.5 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[var(--surface-elevated)] text-[var(--ink-primary)] border border-[var(--border-strong)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] border border-transparent'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Cycle theme (current: ${theme})`}
              className="sm:hidden inline-flex items-center gap-1.5 px-2.5 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-xs font-medium text-[var(--ink-primary)] whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <Moon className="w-4 h-4" aria-hidden="true" />
              ) : theme === 'light' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Monitor className="w-4 h-4" aria-hidden="true" />
              )}
              <span className="capitalize">{theme}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--ink-primary)]"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-4 space-y-3"
          >
            <div className="space-y-1">
              <NavLink
                to="/tools"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-md text-sm font-medium ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`
                }
              >
                Tools
              </NavLink>
              <Link
                to="/#categories"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                Categories
              </Link>
              <NavLink
                to="/favorites"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-md text-sm font-medium ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`
                }
              >
                Favorites
              </NavLink>
              <NavLink
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-md text-sm font-medium ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`
                }
              >
                About
              </NavLink>
              <Link
                to="/tools?focus=search"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Search tools</span>
              </Link>
              <NavLink
                to="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-md text-sm font-medium ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`
                }
              >
                Contact
              </NavLink>
            </div>

            <div className="pt-3 border-t border-[var(--border-hairline)]">
              <p className="px-1 mb-2 text-xs font-medium text-[var(--ink-muted)]">Theme</p>
              <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Mobile theme preference">
                {THEME_OPTIONS.map(({ value, label, Icon }) => {
                  const active = theme === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setTheme(value)}
                      aria-pressed={active}
                      className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md text-xs font-medium border ${
                        active
                          ? 'border-[var(--border-strong)] bg-[var(--canvas)] text-[var(--ink-primary)]'
                          : 'border-[var(--border-hairline)] text-[var(--ink-muted)]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>
        )}
      </header>

      {storageWarning && (
        <div
          role="status"
          className="bg-[var(--status-warn-bg)] border-b border-[var(--status-warn-border)] px-4 py-2 text-center text-xs text-[var(--status-warn-ink)]"
        >
          {storageWarning}
        </div>
      )}
    </>
  );
}
