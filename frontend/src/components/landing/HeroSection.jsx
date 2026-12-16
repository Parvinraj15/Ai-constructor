import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight, Compass, Pause, Play, ShieldCheck } from 'lucide-react';
import AnimatedCounter from '../common/AnimatedCounter';
import { useAuth } from '../../context/AuthContext';
import { HERO_METRICS } from '../../data/landingContent';
import { scrollToSectionById } from '../../utils/scrollToSection';

export default function HeroSection() {
  const videoRef = useRef(null);
  const { isAuthenticated } = useAuth();
  const shouldReduceMotion = useReducedMotion();
  const [isPlaying, setIsPlaying] = useState(!shouldReduceMotion);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (shouldReduceMotion) {
      video.pause();
      setIsPlaying(false);
    } else if (isPlaying) {
      video.play().catch(() => {});
    }
  }, [shouldReduceMotion, isPlaying]);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const scrollToSection = (id) => {
    scrollToSectionById(id, { focusTarget: false });
  };

  return (
    <section
      id="home"
      tabIndex={-1}
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-navy text-white"
    >
      {/* Background Construction Video (Eager above-the-fold LCP media) */}
      <div className="absolute inset-0 z-0">
        <video
          ref={videoRef}
          width={1280}
          height={720}
          poster="/media/posters/hero-construction.jpg"
          autoPlay={!shouldReduceMotion}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          className="h-full w-full object-cover object-center"
        >
          <source src="/media/videos/hero-construction.mp4" type="video/mp4" />
        </video>

        {/* Warm Asphalt-Charcoal Builders Overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-navy-dark/85 via-navy/70 to-navy-dark/95"
        />
        <div
          aria-hidden="true"
          className="blueprint-grid-dark absolute inset-0 opacity-45"
        />
      </div>

      {/* Motion Accessibility Control (WCAG 2.2.2 Pause/Play) */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl justify-end px-4 pt-24 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={isPlaying ? 'Pause background site video' : 'Play background site video'}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/20 bg-navy-dark/70 px-3.5 py-1.5 text-xs font-medium text-stone-200 backdrop-blur-md transition-colors hover:border-orange/60 hover:text-white"
        >
          {isPlaying ? (
            <>
              <Pause className="h-3.5 w-3.5 text-orange" aria-hidden="true" />
              <span>Pause Video</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-orange" aria-hidden="true" />
              <span>Play Video</span>
            </>
          )}
        </button>
      </div>

      {/* Main Hero Copy & Actions */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-4xl">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange/40 bg-navy-dark/75 px-4 py-1.5 text-xs font-semibold tracking-wide text-orange backdrop-blur-md uppercase sm:text-sm"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Vivega Builders &mdash; Cost Estimation &amp; Delay Risk Platform</span>
          </motion.div>

          <motion.h1
            initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="hero-heading font-display font-extrabold text-white"
          >
            Build Smarter.{' '}
            <span className="text-orange">Estimate Better.</span>{' '}
            Deliver On Time.
          </motion.h1>

          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-stone-200 sm:text-lg lg:text-xl"
          >
            An intelligent AI-powered construction platform that predicts project costs,
            identifies delay risks, monitors project progress, and supports better
            construction decisions.
          </motion.p>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-xl bg-orange px-6 py-3 text-base font-bold text-navy shadow-lg shadow-orange/30 transition-all hover:bg-orange-hover hover:shadow-xl active:scale-[0.98]"
            >
              <Compass className="h-5 w-5" aria-hidden="true" />
              <span>Explore Features</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>

            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-base font-semibold text-white backdrop-blur-md transition-all hover:border-orange/70 hover:bg-white/20 active:scale-[0.98]"
            >
              <span>{isAuthenticated ? 'Open Dashboard' : 'Get Started'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </motion.div>
        </div>

        {/* Animated Architecture Scope Counters */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-16 lg:grid-cols-4"
        >
          {HERO_METRICS.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/12 bg-navy-dark/75 p-4 backdrop-blur-md transition-colors hover:border-orange/50 sm:p-5"
            >
              <div className="text-2xl font-extrabold text-orange sm:text-3xl">
                <AnimatedCounter target={item.value} suffix={item.suffix} />
              </div>
              <div className="mt-1 text-sm font-semibold text-white sm:text-base">
                {item.label}
              </div>
              <div className="mt-1 text-xs leading-snug text-stone-300">
                {item.detail}
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <div className="relative z-10 flex justify-center pb-6 pt-2">
        <a
          href="#about"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection('about');
          }}
          className="group inline-flex flex-col items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium tracking-wider text-stone-300 uppercase transition-colors hover:text-orange"
        >
          <span>Scroll to Explore</span>
          <motion.span
            animate={shouldReduceMotion ? undefined : { y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-white/5 group-hover:border-orange"
          >
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </motion.span>
        </a>
      </div>
    </section>
  );
}
