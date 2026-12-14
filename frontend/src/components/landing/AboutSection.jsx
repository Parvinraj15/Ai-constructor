import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Compass, Layers, Target, TriangleAlert } from 'lucide-react';
import { ABOUT_CONTENT } from '../../data/landingContent';

const CARD_ICONS = {
  overview: Layers,
  problem: TriangleAlert,
  solution: Compass,
  objectives: Target,
};

export default function AboutSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="about"
      tabIndex={-1}
      className="relative bg-surface py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Narrative + Architectural Photography */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-navy/15 bg-white px-3.5 py-1 text-xs font-bold tracking-wider text-navy uppercase shadow-xs">
              <span className="h-2 w-2 rounded-full bg-orange" aria-hidden="true" />
              Project Context &amp; Architecture
            </span>

            <h2 className="section-heading mt-4 font-display font-extrabold text-navy">
              {ABOUT_CONTENT.heading}
            </h2>

            <p className="mt-5 text-lg font-semibold leading-relaxed text-navy/90">
              {ABOUT_CONTENT.lead}
            </p>
            <p className="mt-3 text-base leading-relaxed text-ink-muted">
              {ABOUT_CONTENT.body}
            </p>

            {/* Architectural Media Grid */}
            <div className="mt-8 grid grid-cols-12 gap-4">
              <figure className="col-span-7 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-md">
                <img
                  src="/media/images/about-engineers.jpg"
                  alt="Site engineers wearing safety helmets walking across an active building project"
                  width={1280}
                  height={720}
                  loading="lazy"
                  className="aspect-[16/10] h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </figure>
              <div className="col-span-5 flex flex-col gap-4">
                <figure className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-md">
                  <img
                    src="/media/images/about-site.jpg"
                    alt="Aerial view of excavation equipment and earthworks on a construction site"
                    width={1280}
                    height={720}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </figure>
                <figure className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-md">
                  <img
                    src="/media/images/about-framing.jpg"
                    alt="Interior timber and steel framing progress inside a building under construction"
                    width={1280}
                    height={720}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </figure>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-navy">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-orange" aria-hidden="true" />
                ML Cost &amp; Delay Pipelines
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-orange" aria-hidden="true" />
                SHAP Feature Transparency
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-orange" aria-hidden="true" />
                MySQL + Flask REST Architecture
              </span>
            </div>
          </motion.div>

          {/* Right Column: 4 Core Pillars */}
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-6">
            {ABOUT_CONTENT.cards.map((card, index) => {
              const Icon = CARD_ICONS[card.key] || Layers;
              return (
                <motion.article
                  key={card.key}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.45,
                    delay: shouldReduceMotion ? 0 : index * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange/45 hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-orange shadow-sm transition-colors group-hover:bg-orange group-hover:text-navy">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="rounded-full bg-surface px-3 py-1 font-mono text-[0.7rem] font-semibold text-navy/80">
                        {card.tag}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-lg font-bold text-navy">
                      {card.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                      {card.summary}
                    </p>
                  </div>

                  <div className="mt-5 h-0.5 w-10 rounded-full bg-orange/50 transition-all duration-300 group-hover:w-20 group-hover:bg-orange" />
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
