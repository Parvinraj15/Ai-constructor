/**
 * Custom VB Architectural Monogram Emblem for Vivega Builders
 */
export default function BrandLogo({ compact = false }) {
  return (
    <span className="group inline-flex items-center gap-3">
      <span
        aria-hidden="true"
        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-orange bg-navy-dark shadow-md shadow-orange/20 transition-transform duration-200 group-hover:scale-105"
      >
        <svg
          viewBox="0 0 44 44"
          className="h-9 w-9"
          aria-hidden="true"
        >
          {/* Structural corner brackets */}
          <path
            d="M6 12V6h6M32 6h6v6M6 32v6h6M32 38h6v-6"
            fill="none"
            stroke="#E59A1A"
            strokeWidth="2"
            strokeLinecap="square"
            opacity="0.55"
          />
          {/* Bold architectural SB monogram */}
          <text
            x="22"
            y="28"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Barlow, Work Sans, sans-serif"
            fontWeight="800"
            fontSize="18"
            letterSpacing="0.5"
          >
            V<tspan fill="#E59A1A">B</tspan>
          </text>
        </svg>
      </span>

      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-extrabold tracking-wide text-white uppercase">
          Vivega <span className="text-orange">Builders</span>
        </span>
        {!compact && (
          <span className="mt-0.5 text-[0.65rem] font-semibold tracking-widest text-stone-300 uppercase">
            Cost &amp; Delay Intelligence
          </span>
        )}
      </span>
    </span>
  );
}
