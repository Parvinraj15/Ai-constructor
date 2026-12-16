import { Link } from 'react-router-dom';
import BrandLogo from '../common/BrandLogo';
import { NAV_SECTIONS } from '../../data/landingContent';
import { scrollToSectionById } from '../../utils/scrollToSection';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-navy-dark text-stone-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link to="/" className="inline-block rounded-lg">
              <BrandLogo compact />
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-stone-400">
              AI-Based Construction Cost Estimation and Project Management System with Delay
              Risk Prediction. Engineered with React, Framer Motion, Flask, MySQL, Scikit-learn,
              XGBoost, and SHAP.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-display text-sm font-bold tracking-wider text-white uppercase">
              Platform Sections
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_SECTIONS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSectionById(item.id);
                    }}
                    className="transition-colors hover:text-orange"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-display text-sm font-bold tracking-wider text-white uppercase">
              Access &amp; Enquiries
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="transition-colors hover:text-orange">
                  Login (Stage 2 Portal)
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-orange">
                  Get Started / Create Account
                </Link>
              </li>
              <li>
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSectionById('contact');
                  }}
                  className="transition-colors hover:text-orange"
                >
                  Email &amp; WhatsApp Enquiry Desk
                </a>
              </li>
            </ul>
            <p className="mt-5 text-xs leading-relaxed text-stone-400">
              Construction video and photography assets licensed for free project use via
              Mixkit Stock Video Free License.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-stone-400 sm:flex-row sm:items-center">
          <span>
            Vivega Builders &mdash; Construction Cost Estimation &amp; Delay Risk Platform
          </span>
          <span className="font-mono text-stone-400">Stage 1: Builders Landing Architecture</span>
        </div>
      </div>
    </footer>
  );
}
