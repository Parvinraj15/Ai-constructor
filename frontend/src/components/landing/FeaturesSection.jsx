import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Cpu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { FEATURES_DATA } from '../../data/landingContent';
import { useLazyVideo } from '../../hooks/useLazyVideo';

const FEATURE_ROUTES = {
  'cost-estimation': '/dashboard/cost-estimation',
  'project-management': '/dashboard/projects',
  'delay-prediction': '/dashboard/delay-prediction',
  'material-forecasting': '/dashboard/materials',
  'progress-monitoring': '/dashboard/progress',
  'explainable-ai': '/dashboard/delay-prediction',
};

function FeatureVideoCard({ feature, index, onLearnMore }) {
  const shouldReduceMotion = useReducedMotion();
  const { videoRef, activeSrc, activePoster, prefersReducedMotion } = useLazyVideo(
    feature.videoSrc,
    feature.posterSrc
  );

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.45,
        delay: shouldReduceMotion ? 0 : (index % 3) * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange/50 hover:shadow-xl"
    >
      {/* Looping Construction Video Header with Dark Overlay & Hover Zoom */}
      <div className="relative aspect-video w-full overflow-hidden bg-navy">
        <video
          ref={videoRef}
          width={1280}
          height={720}
          loading="lazy"
          preload="metadata"
          autoPlay={!prefersReducedMotion}
          muted
          loop
          playsInline
          src={activeSrc}
          poster={activePoster}
          aria-label={feature.videoAlt}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-navy-dark/85 via-navy/35 to-navy-dark/25 transition-opacity duration-300 group-hover:opacity-90"
        />

        <div className="absolute inset-x-4 bottom-3 flex items-center justify-between gap-2">
          <span className="rounded-md bg-orange px-2.5 py-1 text-[0.7rem] font-bold tracking-wide text-navy uppercase shadow-sm">
            {feature.badge}
          </span>
          <span className="rounded-md border border-white/20 bg-navy-dark/70 px-2.5 py-1 font-mono text-[0.68rem] text-stone-200 backdrop-blur-sm">
            Module 0{index + 1}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <h3 className="font-display text-xl font-bold text-navy transition-colors group-hover:text-navy-light">
            {feature.title}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
            {feature.description}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4">
          <span className="text-xs font-medium text-stone-500">{feature.modelType}</span>
          <button
            type="button"
            onClick={() => onLearnMore(feature)}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg bg-navy px-3.5 py-2 text-xs font-semibold text-white transition-all hover:bg-orange hover:text-navy"
          >
            <span>Learn More</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export default function FeaturesSection({ selectedFeature, onSelectFeature }) {
  const { isAuthenticated } = useAuth();
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedFeature) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedFeature]);

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      onSelectFeature(null);
    }
  };

  return (
    <section id="features" tabIndex={-1} className="bg-white py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-orange/30 bg-orange/10 px-4 py-1 text-xs font-bold tracking-wider text-navy uppercase">
            <Cpu className="h-3.5 w-3.5 text-orange" aria-hidden="true" />
            Core Platform Capabilities
          </span>
          <h2 className="section-heading mt-4 font-display font-extrabold text-navy">
            Six Intelligent Modules Built for Modern Construction Teams
          </h2>
          <p className="mt-4 text-base text-ink-muted sm:text-lg">
            Every workflow connects structured project data with machine learning predictions,
            explainable SHAP attributions, and actionable execution controls.
          </p>
        </div>

        <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES_DATA.map((feature, index) => (
            <FeatureVideoCard
              key={feature.id}
              feature={feature}
              index={index}
              onLearnMore={onSelectFeature}
            />
          ))}
        </div>
      </div>

      {/* Native Accessible Feature Specification Dialog */}
      <dialog
        ref={dialogRef}
        aria-labelledby="feature-modal-title"
        onClose={() => onSelectFeature(null)}
        onClick={handleBackdropClick}
        className="feature-dialog w-full"
      >
        {selectedFeature && (
          <div className="flex flex-col">
            <div className="relative aspect-[16/7] w-full overflow-hidden bg-navy">
              <video
                width={1280}
                height={720}
                autoPlay
                muted
                loop
                playsInline
                src={selectedFeature.videoSrc}
                poster={selectedFeature.posterSrc}
                aria-label={selectedFeature.videoAlt}
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-navy-dark via-navy/55 to-transparent"
              />
              <button
                type="button"
                onClick={() => onSelectFeature(null)}
                aria-label="Close feature details"
                className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-navy-dark/75 text-white backdrop-blur-sm transition-colors hover:bg-orange hover:text-navy"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="absolute inset-x-6 bottom-5">
                <span className="rounded bg-orange px-2.5 py-0.5 text-xs font-bold text-navy uppercase">
                  {selectedFeature.badge}
                </span>
                <h3
                  id="feature-modal-title"
                  className="mt-2 font-display text-2xl font-extrabold text-white"
                >
                  {selectedFeature.title}
                </h3>
              </div>
            </div>

            <div className="space-y-6 p-6 sm:p-8">
              <div>
                <p className="text-base leading-relaxed text-ink">
                  {selectedFeature.description}
                </p>
                <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-surface px-3 py-1.5 font-mono text-xs font-semibold text-navy">
                  <span>Engine:</span>
                  <span className="text-orange-hover">{selectedFeature.modelType}</span>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="rounded-xl border border-stone-200 bg-surface p-4">
                  <h4 className="font-display text-sm font-bold tracking-wide text-navy uppercase">
                    Key Inputs Captured
                  </h4>
                  <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                    {selectedFeature.inputs.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-orange"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-stone-200 bg-surface p-4">
                  <h4 className="font-display text-sm font-bold tracking-wide text-navy uppercase">
                    System Outputs
                  </h4>
                  <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                    {selectedFeature.outputs.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-navy"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-stone-100 pt-4">
                <button
                  type="button"
                  onClick={() => onSelectFeature(null)}
                  className="min-h-[42px] rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface"
                >
                  Close
                </button>
                <Link
                  to={
                    isAuthenticated
                      ? FEATURE_ROUTES[selectedFeature.id] || '/dashboard'
                      : '/register'
                  }
                  onClick={() => onSelectFeature(null)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-orange px-5 py-2 text-sm font-bold text-navy transition-colors hover:bg-orange-hover"
                >
                  <span>
                    {isAuthenticated ? 'Open Module in Workspace' : 'Continue to Workspace'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
