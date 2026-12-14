import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { FEATURES_DATA, NAV_SECTIONS } from '../../data/landingContent';
import { scrollToSectionById, unlockBodyScroll } from '../../utils/scrollToSection';

export default function Navbar({ activeSection, isScrolled, onSelectFeature }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();
  const isLanding = location.pathname === '/';

  const [featuresOpen, setFeaturesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileFeaturesOpen, setMobileFeaturesOpen] = useState(false);

  const dropdownRef = useRef(null);
  const mobileToggleRef = useRef(null);

  const solidHeader = !isLanding || isScrolled || mobileOpen;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setFeaturesOpen(false);
        if (mobileOpen) {
          setMobileOpen(false);
          mobileToggleRef.current?.focus();
        }
      }
    };
    const handlePointerDown = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setFeaturesOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    setFeaturesOpen(false);
    setMobileFeaturesOpen(false);
    setMobileOpen(false);
    unlockBodyScroll();
  }, [location.pathname]);

  const closeMenus = () => {
    const wasMobileOpen = mobileOpen;
    unlockBodyScroll();
    setFeaturesOpen(false);
    setMobileFeaturesOpen(false);
    setMobileOpen(false);
    return wasMobileOpen;
  };

  const handleSectionLink = (e, sectionId) => {
    e.preventDefault();
    const wasMobileOpen = closeMenus();

    if (!isLanding) {
      navigate(`/#${sectionId}`);
      return;
    }

    scrollToSectionById(sectionId, { delayMs: wasMobileOpen ? 60 : 0 });
  };

  const handleFeaturePick = (feature) => {
    const wasMobileOpen = closeMenus();
    if (!isLanding) {
      onSelectFeature?.(feature);
      navigate('/#features');
      return;
    }

    scrollToSectionById('features', {
      delayMs: wasMobileOpen ? 60 : 0,
      focusTarget: false,
    });
    if (onSelectFeature) {
      window.setTimeout(() => onSelectFeature(feature), wasMobileOpen ? 120 : 0);
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        solidHeader
          ? 'bg-navy/95 backdrop-blur-md shadow-lg shadow-navy-dark/30 border-b border-orange/20'
          : 'bg-gradient-to-b from-navy-dark/80 via-navy-dark/40 to-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* SB Builders Logo */}
        <Link
          to="/"
          onClick={(e) => {
            if (isLanding) {
              handleSectionLink(e, 'home');
            } else {
              closeMenus();
            }
          }}
          className="rounded-lg py-0.5 text-white"
        >
          <BrandLogo />
        </Link>

        {/* Desktop Primary Navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-5 xl:gap-6 lg:flex">
          <ul className="flex items-center gap-4 xl:gap-6">
            {NAV_SECTIONS.map((item) => {
              const isActive = isLanding && activeSection === item.id;

              if (item.hasDropdown) {
                return (
                  <li
                    key={item.id}
                    ref={dropdownRef}
                    className="relative"
                    onMouseEnter={() => setFeaturesOpen(true)}
                    onMouseLeave={() => setFeaturesOpen(false)}
                  >
                    <div className="flex items-center gap-0.5">
                      <a
                        href={item.href}
                        onClick={(e) => handleSectionLink(e, item.id)}
                        aria-current={isActive ? 'true' : undefined}
                        className={`nav-underline py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                          isActive ? 'is-active text-white' : 'text-stone-200 hover:text-white'
                        }`}
                      >
                        {item.label}
                      </a>
                      <button
                        type="button"
                        aria-expanded={featuresOpen}
                        aria-controls="desktop-features-dropdown"
                        aria-label="Toggle Features submenu"
                        onClick={() => setFeaturesOpen((prev) => !prev)}
                        className="rounded p-1 text-stone-300 transition-colors hover:text-orange"
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${
                            featuresOpen ? 'rotate-180 text-orange' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <AnimatePresence>
                      {featuresOpen && (
                        <motion.div
                          id="desktop-features-dropdown"
                          initial={{ opacity: 0, y: 8, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.98 }}
                          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute left-0 top-full mt-2 w-80 rounded-xl border border-orange/25 bg-navy p-2 shadow-2xl shadow-navy-dark/70"
                        >
                          <div className="px-3 py-1.5 text-[0.7rem] font-semibold tracking-wider text-orange uppercase">
                            Platform Capabilities
                          </div>
                          <ul className="space-y-0.5">
                            {FEATURES_DATA.map((feat) => (
                              <li key={feat.id}>
                                <button
                                  type="button"
                                  onClick={() => handleFeaturePick(feat)}
                                  className="flex w-full items-start justify-between gap-2 rounded-lg px-3 py-2 text-left transition-colors hover:bg-white/10"
                                >
                                  <span>
                                    <span className="block text-sm font-semibold text-white">
                                      {feat.title}
                                    </span>
                                    <span className="block text-xs text-stone-300 line-clamp-1">
                                      {feat.badge}
                                    </span>
                                  </span>
                                  <span className="mt-0.5 shrink-0 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.65rem] text-orange">
                                    View
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              }

              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => handleSectionLink(e, item.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`nav-underline py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                      isActive ? 'is-active text-white' : 'text-stone-200 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3 border-l border-white/15 pl-4">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-orange px-4 py-2 text-sm font-bold text-navy whitespace-nowrap shadow-md shadow-orange/25 transition-all hover:bg-orange-hover"
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  <span>Dashboard</span>
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    navigate('/login');
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/20 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="nav-underline rounded-lg px-2.5 py-2 text-sm font-semibold text-white transition-colors hover:text-orange"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-orange px-4 py-2 text-sm font-bold text-navy whitespace-nowrap shadow-md shadow-orange/25 transition-all hover:bg-orange-hover hover:shadow-lg active:scale-[0.98]"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </nav>

        {/* Mobile Hamburger Toggle */}
        <button
          ref={mobileToggleRef}
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-white/10 bg-navy lg:hidden"
          >
            <div className="max-h-[calc(100dvh-5rem)] overflow-y-auto px-4 py-5 sm:px-6">
              <ul className="space-y-1">
                {NAV_SECTIONS.map((item) => {
                  const isActive = isLanding && activeSection === item.id;

                  if (item.hasDropdown) {
                    return (
                      <li key={item.id} className="rounded-lg">
                        <div className="flex items-center justify-between">
                          <a
                            href={item.href}
                            onClick={(e) => handleSectionLink(e, item.id)}
                            aria-current={isActive ? 'true' : undefined}
                            className={`flex min-h-[44px] flex-1 items-center rounded-lg px-3 text-base font-medium ${
                              isActive ? 'bg-white/10 text-orange' : 'text-stone-100'
                            }`}
                          >
                            {item.label}
                          </a>
                          <button
                            type="button"
                            aria-expanded={mobileFeaturesOpen}
                            aria-controls="mobile-features-list"
                            aria-label="Expand Features submenu"
                            onClick={() => setMobileFeaturesOpen((prev) => !prev)}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-stone-300 hover:bg-white/10 hover:text-white"
                          >
                            <ChevronDown
                              className={`h-5 w-5 transition-transform duration-200 ${
                                mobileFeaturesOpen ? 'rotate-180 text-orange' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>

                        <AnimatePresence>
                          {mobileFeaturesOpen && (
                            <motion.ul
                              id="mobile-features-list"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-1 ml-3 space-y-1 overflow-hidden border-l-2 border-orange/45 pl-4"
                            >
                              {FEATURES_DATA.map((feat) => (
                                <li key={feat.id}>
                                  <button
                                    type="button"
                                    onClick={() => handleFeaturePick(feat)}
                                    className="flex min-h-[40px] w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm text-stone-300 hover:bg-white/10 hover:text-white"
                                  >
                                    <span>{feat.title}</span>
                                    <span className="text-xs text-orange">{feat.badge}</span>
                                  </button>
                                </li>
                              ))}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </li>
                    );
                  }

                  return (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        onClick={(e) => handleSectionLink(e, item.id)}
                        aria-current={isActive ? 'true' : undefined}
                        className={`flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium transition-colors ${
                          isActive
                            ? 'bg-white/10 text-orange'
                            : 'text-stone-100 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        {item.label}
                      </a>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-5">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/dashboard"
                      onClick={closeMenus}
                      className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-orange px-4 text-sm font-bold text-navy transition-colors hover:bg-orange-hover"
                    >
                      <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                      <span>Dashboard</span>
                    </Link>
                    <button
                      type="button"
                      onClick={async () => {
                        closeMenus();
                        await logout();
                        navigate('/login');
                      }}
                      className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-white/25 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span>Logout</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={closeMenus}
                      className="flex min-h-[44px] items-center justify-center rounded-lg border border-white/25 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={closeMenus}
                      className="flex min-h-[44px] items-center justify-center rounded-lg bg-orange px-4 text-sm font-bold text-navy transition-colors hover:bg-orange-hover"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
