import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  BarChart3,
  Calculator,
  ClipboardList,
  Cpu,
  FolderPlus,
  Sparkles,
} from 'lucide-react';
import { HOW_IT_WORKS_STEPS } from '../../data/landingContent';

const STEP_ICONS = {
  FolderPlus,
  ClipboardList,
  Cpu,
  Calculator,
  AlertTriangle,
  Sparkles,
  BarChart3,
};

export default function HowItWorksSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="how-it-works"
      tabIndex={-1}
      className="blueprint-grid relative overflow-hidden bg-surface py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-navy/15 bg-white px-4 py-1 text-xs font-bold tracking-wider text-navy uppercase shadow-xs">
            <span className="h-2 w-2 rounded-full bg-orange" aria-hidden="true" />
            End-to-End Execution Pipeline
          </span>
          <h2 className="section-heading mt-4 font-display font-extrabold text-navy">
            How It Works
          </h2>
          <p className="mt-4 text-base text-ink-muted sm:text-lg">
            Seven structured stages from initial project registration to AI-assisted cost
            forecasting, delay risk analysis, SHAP explanation, and live progress tracking.
          </p>
        </div>

        {/* 7-Step Connected Timeline */}
        <ol className="relative mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map((item, idx) => {
            const Icon = STEP_ICONS[item.icon] || Cpu;
            const isLast = idx === HOW_IT_WORKS_STEPS.length - 1;

            return (
              <motion.li
                key={item.step}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: shouldReduceMotion ? 0 : idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`group relative flex flex-col rounded-2xl border border-stone-200/90 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange/50 hover:shadow-lg ${
                  idx === 6 ? 'md:col-span-2 lg:col-span-2 bg-navy text-white border-navy' : ''
                }`}
              >
                {/* Connecting horizontal cue on desktop cards */}
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-6 top-12 hidden h-0.5 w-6 bg-gradient-to-r from-orange to-navy/25 lg:block"
                  />
                )}

                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${
                      idx === 6
                        ? 'bg-orange text-navy'
                        : 'bg-navy text-orange group-hover:bg-orange group-hover:text-navy'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span
                    className={`font-mono text-2xl font-bold ${
                      idx === 6 ? 'text-orange/85' : 'text-stone-300 group-hover:text-orange'
                    }`}
                  >
                    {item.step}
                  </span>
                </div>

                <h3
                  className={`mt-5 font-display text-lg font-bold ${
                    idx === 6 ? 'text-white' : 'text-navy'
                  }`}
                >
                  {item.title}
                </h3>
                <p
                  className={`mt-2.5 text-sm leading-relaxed ${
                    idx === 6 ? 'text-stone-200' : 'text-ink-muted'
                  }`}
                >
                  {item.description}
                </p>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
