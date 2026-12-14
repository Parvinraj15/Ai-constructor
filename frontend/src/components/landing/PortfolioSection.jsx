import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Building, CalendarClock, Layers, MessageSquarePlus, Ruler } from 'lucide-react';
import { ENQUIRY_GUIDE_STEPS, PORTFOLIO_PROJECTS } from '../../data/landingContent';
import { scrollToSectionById } from '../../utils/scrollToSection';

export default function PortfolioSection({ onUseEnquiryTemplate }) {
  const shouldReduceMotion = useReducedMotion();

  const handleSelectPortfolio = (project) => {
    if (onUseEnquiryTemplate) {
      onUseEnquiryTemplate({
        subject: project.enquirySubject,
        message: project.enquiryMessage,
        sourceTitle: project.title,
      });
    }
    scrollToSectionById('contact', { focusTarget: false });
  };

  return (
    <section id="portfolio" tabIndex={-1} className="bg-surface py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-navy/15 bg-white px-4 py-1 text-xs font-bold tracking-wider text-navy uppercase shadow-xs">
              <Building className="h-3.5 w-3.5 text-orange" aria-hidden="true" />
              Builders Portfolio &amp; Enquiry Blueprints
            </span>
            <h2 className="section-heading mt-4 font-display font-extrabold text-navy">
              Reference Construction Portfolios &amp; How to Create an Enquiry
            </h2>
            <p className="mt-4 text-base text-ink-muted sm:text-lg">
              Explore sample structural build specifications across commercial, residential,
              mixed-use, and heavy civil categories—or pick any portfolio card to auto-fill a
              ready-to-send construction enquiry via Email or WhatsApp.
            </p>
          </div>
        </div>

        {/* How to Create an Enquiry — 4-Step Guide Strip */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mt-10 rounded-2xl border border-orange/35 bg-navy p-6 text-white shadow-lg sm:p-8"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-5 sm:flex-row sm:items-center">
            <div>
              <span className="font-mono text-xs font-semibold tracking-wider text-orange uppercase">
                Client Enquiry Playbook
              </span>
              <h3 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                How to Create a Construction Project Enquiry in 4 Steps
              </h3>
            </div>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToSectionById('contact', { focusTarget: false });
              }}
              className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl bg-orange px-4 py-2 text-sm font-bold text-navy transition-colors hover:bg-orange-hover"
            >
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              <span>Open Enquiry Desk</span>
            </a>
          </div>

          <ol className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ENQUIRY_GUIDE_STEPS.map((item) => (
              <li
                key={item.step}
                className="rounded-xl border border-white/10 bg-navy-light/70 p-4"
              >
                <span className="inline-block rounded bg-orange/20 px-2.5 py-0.5 font-mono text-xs font-bold text-orange">
                  Step {item.step}
                </span>
                <h4 className="mt-3 font-display text-base font-bold text-white">
                  {item.title}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
                  {item.detail}
                </p>
              </li>
            ))}
          </ol>
        </motion.div>

        {/* Reference Builders Portfolio Cards */}
        <div className="mt-12 grid gap-7 md:grid-cols-2">
          {PORTFOLIO_PROJECTS.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.45,
                delay: shouldReduceMotion ? 0 : idx * 0.07,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange/50 hover:shadow-xl"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-navy">
                <img
                  src={project.imageSrc}
                  alt={project.imageAlt}
                  width={1280}
                  height={720}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-navy-dark/85 via-navy/25 to-transparent"
                />
                <div className="absolute inset-x-5 bottom-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-md bg-orange px-3 py-1 text-xs font-bold tracking-wide text-navy uppercase shadow-sm">
                    {project.category}
                  </span>
                  <span className="rounded-md border border-white/25 bg-navy-dark/75 px-3 py-1 font-mono text-xs text-stone-200 backdrop-blur-sm">
                    {project.quality}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h3 className="font-display text-xl font-bold text-navy">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {project.summary}
                  </p>

                  <dl className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-stone-200 bg-surface p-3.5 text-xs">
                    <div>
                      <dt className="flex items-center gap-1 font-semibold text-ink-muted">
                        <Ruler className="h-3.5 w-3.5 text-orange-hover" aria-hidden="true" />
                        <span>Area</span>
                      </dt>
                      <dd className="mt-1 font-mono font-bold text-navy">{project.area}</dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1 font-semibold text-ink-muted">
                        <Layers className="h-3.5 w-3.5 text-orange-hover" aria-hidden="true" />
                        <span>Structure</span>
                      </dt>
                      <dd className="mt-1 font-mono font-bold text-navy">{project.floors}</dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1 font-semibold text-ink-muted">
                        <CalendarClock className="h-3.5 w-3.5 text-orange-hover" aria-hidden="true" />
                        <span>Duration</span>
                      </dt>
                      <dd className="mt-1 font-mono font-bold text-navy">{project.timeline}</dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4">
                  <span className="text-xs font-medium text-ink-muted">
                    Reference Specification
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectPortfolio(project)}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-navy px-4 py-2 text-xs font-bold text-white transition-all hover:bg-orange hover:text-navy"
                  >
                    <span>Use as Enquiry Template</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
