import React from 'react';

interface EmblemProps {
  courseId: string;
  className?: string;
}

/**
 * Brilliant.org 3D geometric category emblems matching the exact Topics screenshots.
 */
export function TopicCategoryEmblem({ courseId, className = 'w-11 h-11' }: EmblemProps) {
  switch (courseId) {
    case 'visual-algebra':
      // Vibrant electric-blue 3D "%" emblem (Brilliant Math Foundations)
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="alg-blue" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
          </defs>
          <circle cx="14" cy="14" r="6.5" fill="#1D4ED8" />
          <circle cx="13" cy="13" r="6" fill="url(#alg-blue)" />
          <rect x="29" y="29" width="12" height="12" rx="2.5" fill="#1E3A8A" />
          <rect x="27.5" y="27.5" width="12" height="12" rx="2.5" fill="#3B82F6" />
          <path d="M12 37L36 11" stroke="#1E40AF" strokeWidth="7" strokeLinecap="round" />
          <path d="M11 36L35 10" stroke="#60A5FA" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'probability-data':
      // Warm amber/orange 3D layered mountain/bars emblem (Brilliant Data Analysis)
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="6" y="24" width="12" height="17" rx="3" fill="#C2410C" />
          <rect x="8" y="22" width="11" height="17" rx="3" fill="#F97316" />
          <rect x="17" y="13" width="13" height="28" rx="3" fill="#9A3412" />
          <rect x="19" y="10" width="12" height="29" rx="3" fill="#FB923C" />
          <rect x="29" y="20" width="12" height="21" rx="3" fill="#EA580C" />
          <rect x="31" y="18" width="10" height="21" rx="3" fill="#FDBA74" />
        </svg>
      );

    case 'computer-science':
      // Vibrant violet/purple stacked isometric layers (Brilliant Programming & CS)
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <polygon points="24,29 42,36 24,43 6,36" fill="#6D28D9" />
          <polygon points="24,20 42,27 24,34 6,27" fill="#8B5CF6" />
          <polygon points="24,9 42,16 24,23 6,16" fill="#C084FC" />
          <polygon points="24,9 42,16 24,20 6,16" fill="#DDD6FE" opacity="0.45" />
        </svg>
      );

    case 'python-track':
      // Purple curly-brace & cursor emblem (Brilliant Python)
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path
            d="M17 11C13 11 12 13.5 12 17V20C12 22.5 10 24 8 24C10 24 12 25.5 12 28V31C12 34.5 13 37 17 37"
            fill="none"
            stroke="#C084FC"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <rect x="22" y="10" width="6" height="28" rx="3" fill="#9333EA" />
          <rect x="21" y="10" width="5" height="28" rx="2.5" fill="#A855F7" />
          <path
            d="M32 14L40 24L32 34"
            fill="none"
            stroke="#E9D5FF"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'logic-circuits':
      // Purple branching technology circuit trident (Brilliant Technology)
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path
            d="M12 10V20C12 24 16 26 20 26V39M36 10V20C36 24 32 26 28 26V39M24 14V39"
            fill="none"
            stroke="#9333EA"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11 10V19C11 23 15 25 19 25V38M35 10V19C35 23 31 25 27 25V38M23 14V38"
            fill="none"
            stroke="#C084FC"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="11.5" cy="10" r="3.5" fill="#E9D5FF" />
          <circle cx="35.5" cy="10" r="3.5" fill="#E9D5FF" />
          <circle cx="23.5" cy="14" r="3.5" fill="#DDD6FE" />
        </svg>
      );

    case 'physics-motion':
      // Glowing golden 3D science spheres (Brilliant Science)
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle cx="29" cy="29" r="10.5" fill="#854D0E" />
          <circle cx="27.5" cy="28" r="9.5" fill="#CA8A04" />
          <circle cx="25" cy="16" r="9.5" fill="#EAB308" />
          <circle cx="17" cy="28" r="10" fill="#FACC15" />
          <circle cx="14" cy="25" r="3" fill="#FEF9C3" opacity="0.7" />
        </svg>
      );

    case 'graph-theory':
    default:
      // Electric blue 3D impossible Penrose triangle (Brilliant Mind-Bending Math)
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <polygon
            points="24,7 41,37 7,37"
            fill="none"
            stroke="#2563EB"
            strokeWidth="7"
            strokeLinejoin="round"
          />
          <polygon
            points="24,12 37,35 11,35"
            fill="none"
            stroke="#60A5FA"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path d="M24 7L34 25L24 25" fill="none" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
}

interface LessonTileProps {
  lessonId: string;
  className?: string;
}

/**
 * Colorful miniature geometric illustrations inside Brilliant's dark square lesson tiles.
 */
export function LessonTileIllustration({
  lessonId,
  className = 'w-14 h-14',
}: LessonTileProps) {
  switch (lessonId) {
    case 'math-fractions':
      // Partitioned easel grid (Brilliant Fractions tile)
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M22 46L18 56M42 46L46 56M32 10V15" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          <rect x="14" y="14" width="36" height="32" rx="4" fill="#1E3A8A" stroke="#60A5FA" strokeWidth="2.5" />
          <rect x="17" y="17" width="14" height="12" rx="2" fill="#FFFFFF" />
          <rect x="33" y="17" width="14" height="12" rx="2" fill="#3B82F6" />
          <rect x="17" y="31" width="14" height="12" rx="2" fill="#FACC15" />
          <rect x="33" y="31" width="14" height="12" rx="2" fill="#60A5FA" />
        </svg>
      );

    case 'algebra-1-balance':
      // Balance scale with blue weights (Brilliant Solving Equations tile)
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M24 52H40L32 34Z" fill="#3B82F6" />
          <rect x="10" y="30" width="44" height="4.5" rx="2" fill="#60A5FA" />
          <rect x="12" y="18" width="12" height="12" rx="2.5" fill="#FACC15" />
          <circle cx="46" cy="24" r="6" fill="#93C5FD" />
          <rect x="20" y="50" width="24" height="4" rx="2" fill="#1D4ED8" />
        </svg>
      );

    case 'math-negatives':
      // Opposite +/- tiles (Brilliant Negative Numbers tile)
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="12" y="28" width="22" height="22" rx="5" fill="#3B82F6" />
          <path d="M23 33V45M17 39H29" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="30" y="14" width="22" height="22" rx="5" fill="#1D4ED8" stroke="#60A5FA" strokeWidth="2" />
          <path d="M35 25H47" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M16 22L24 16V20H28V24H24V28L16 22Z" fill="#FACC15" />
        </svg>
      );

    case 'algebra-2-slope':
      // Coordinate plane with diagonal vector (Brilliant Coordinate Plane tile)
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="12" y="12" width="40" height="40" rx="8" fill="#1D4ED8" stroke="#60A5FA" strokeWidth="2" />
          <path d="M32 14V50M14 32H50" stroke="#93C5FD" strokeWidth="1.5" opacity="0.65" />
          <path d="M18 44L46 18" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
          <circle cx="23" cy="39" r="3.5" fill="#FFFFFF" />
          <circle cx="42" cy="22" r="3.5" fill="#22C55E" />
        </svg>
      );

    case 'math-percents':
      // Stacked bills/tickets (Brilliant Percents tile)
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="10" y="22" width="38" height="24" rx="5" fill="#1D4ED8" transform="rotate(-12 29 34)" />
          <rect x="14" y="20" width="38" height="24" rx="5" fill="#60A5FA" transform="rotate(-5 33 32)" />
          <circle cx="33" cy="32" r="6" fill="#FACC15" />
          <circle cx="20" cy="26" r="2.2" fill="#E0F2FE" />
          <circle cx="46" cy="38" r="2.2" fill="#E0F2FE" />
        </svg>
      );

    case 'algebra-3-modular':
      // Color mixing palette (Brilliant Proportional Reasoning tile)
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path
            d="M32 12C19 12 10 21 10 33C10 44 19 52 30 52C34 52 37 50 37 46C37 44 36 42 38 41C40 40 43 41 46 41C51 41 54 36 54 31C54 20 44 12 32 12Z"
            fill="#3B82F6"
          />
          <circle cx="22" cy="26" r="4" fill="#FACC15" />
          <circle cx="34" cy="21" r="4" fill="#FFFFFF" />
          <circle cx="44" cy="28" r="4" fill="#F97316" />
          <circle cx="23" cy="39" r="3.5" fill="#22C55E" />
        </svg>
      );

    case 'data-visual':
      // Orange pie-chart notebook (Brilliant Exploring Data Visually tile)
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="16" y="11" width="34" height="42" rx="5" fill="#FDBA74" />
          <rect x="16" y="11" width="34" height="10" rx="4" fill="#F97316" />
          <circle cx="33" cy="34" r="10" fill="#EA580C" />
          <path d="M33 34V24A10 10 0 0 1 43 34Z" fill="#FACC15" />
          <path d="M12 18H19M12 28H19M12 38H19M12 46H19" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'prob-1-urns':
      // Histogram + sphere (Brilliant Probability in Data tile)
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="14" y="34" width="7" height="16" rx="2" fill="#F97316" />
          <rect x="24" y="24" width="7" height="26" rx="2" fill="#FB923C" />
          <rect x="34" y="16" width="7" height="34" rx="2" fill="#FDBA74" />
          <rect x="44" y="28" width="7" height="22" rx="2" fill="#EA580C" />
          <circle cx="20" cy="20" r="7" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      );

    case 'data-clustering':
      // Grouped cluster blobs (Brilliant Clustering & Classification tile)
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="26" cy="26" rx="14" ry="11" fill="#7C3AED" opacity="0.45" stroke="#A855F7" strokeWidth="2" />
          <ellipse cx="40" cy="40" rx="13" ry="11" fill="#EA580C" opacity="0.45" stroke="#FB923C" strokeWidth="2" />
          <circle cx="22" cy="24" r="3.5" fill="#C084FC" />
          <circle cx="30" cy="28" r="3.5" fill="#A855F7" />
          <circle cx="38" cy="38" r="3.5" fill="#F97316" />
          <circle cx="45" cy="42" r="3.5" fill="#FACC15" />
        </svg>
      );

    case 'data-regression':
      // Rising trend thermometer/axis (Brilliant Regression tile)
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="26" y="10" width="12" height="32" rx="6" fill="#1E293B" stroke="#FB923C" strokeWidth="2.5" />
          <circle cx="32" cy="44" r="10" fill="#F97316" stroke="#FDBA74" strokeWidth="2" />
          <rect x="30" y="22" width="4" height="20" rx="2" fill="#FACC15" />
          <circle cx="16" cy="30" r="3" fill="#60A5FA" />
          <circle cx="48" cy="20" r="3" fill="#60A5FA" />
        </svg>
      );

    case 'prob-2-bayes':
      // Glowing crystal orb (Brilliant Predicting with Probability tile)
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="28" r="16" fill="#F97316" />
          <circle cx="27" cy="23" r="6" fill="#FED7AA" opacity="0.7" />
          <rect x="20" y="44" width="24" height="7" rx="3.5" fill="#7C3AED" />
          <path d="M18 46H46" stroke="#C084FC" strokeWidth="2" />
        </svg>
      );

    case 'phys-1-velocity':
      // Glowing lightbulb with gear (Brilliant Scientific Thinking tile)
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="26" r="14" fill="#FACC15" />
          <circle cx="28" cy="22" r="4.5" fill="#FEF9C3" />
          <rect x="25" y="40" width="14" height="7" rx="2" fill="#94A3B8" />
          <rect x="27" y="48" width="10" height="4" rx="2" fill="#64748B" />
          <circle cx="44" cy="16" r="5" fill="#3B82F6" stroke="#93C5FD" strokeWidth="2" />
        </svg>
      );

    case 'phys-2-torque':
      // Desk lamp circuit (Brilliant Circuits tile)
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M22 48L30 28L42 18" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36 12L50 22L42 29L32 20Z" fill="#FACC15" />
          <rect x="16" y="47" width="22" height="6" rx="3" fill="#475569" />
          <circle cx="44" cy="26" r="4" fill="#FEF08A" />
        </svg>
      );

    case 'sci-digital-circuits':
    case 'logic-1-gates':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M8 22H22M8 42H22M44 32H56" stroke="#60A5FA" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M20 16H32C40 16 46 23 46 32C46 41 40 48 32 48H20V16Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" />
          <circle cx="10" cy="22" r="4" fill="#3B82F6" />
          <circle cx="10" cy="42" r="4" fill="#3B82F6" />
          <circle cx="54" cy="32" r="4.5" fill="#22C55E" />
        </svg>
      );

    case 'sci-puzzles':
      // Puzzle piece + lightbulb (Brilliant Science Puzzles tile)
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="14" y="16" width="36" height="32" rx="6" fill="#CA8A04" />
          <circle cx="32" cy="14" r="6" fill="#EAB308" />
          <circle cx="32" cy="32" r="9" fill="#FEF08A" />
          <rect x="28" y="41" width="8" height="4" rx="1.5" fill="#64748B" />
        </svg>
      );

    case 'sci-quantum':
      // Golden dilution refrigerator chandelier (Brilliant Quantum Computing tile)
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="14" y="12" width="36" height="6" rx="3" fill="#FACC15" />
          <rect x="18" y="24" width="28" height="5" rx="2.5" fill="#EAB308" />
          <rect x="22" y="35" width="20" height="5" rx="2.5" fill="#CA8A04" />
          <path d="M22 18V35M32 18V48M42 18V35" stroke="#A855F7" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="49" r="5" fill="#C084FC" />
        </svg>
      );

    case 'logic-2-xor':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M12 18C18 26 18 38 12 46" fill="none" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M19 18C26 18 38 22 46 32C38 42 26 46 19 46C24 38 24 26 19 18Z" fill="#3B82F6" stroke="#93C5FD" strokeWidth="2" />
          <path d="M46 32H56" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="54" cy="32" r="4" fill="#FACC15" />
        </svg>
      );

    case 'logic-3-universal':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="14" y="14" width="36" height="36" rx="8" fill="#1E3A8A" stroke="#60A5FA" strokeWidth="2.5" />
          <rect x="22" y="22" width="20" height="20" rx="4" fill="#FACC15" />
          <path d="M22 8V14M32 8V14M42 8V14M22 50V56M32 50V56M42 50V56" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'cs-1-binary':
    case 'py-1-variables':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="10" y="16" width="19" height="32" rx="5" fill="#7C3AED" />
          <rect x="35" y="16" width="19" height="32" rx="5" fill="#3B82F6" />
          <text x="19.5" y="38" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="800" fontFamily="monospace">1</text>
          <text x="44.5" y="38" textAnchor="middle" fill="#E0E7FF" fontSize="18" fontWeight="800" fontFamily="monospace">0</text>
        </svg>
      );

    case 'cs-2-sorting':
    case 'py-2-loops':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="10" y="36" width="10" height="16" rx="3" fill="#A855F7" />
          <rect x="23" y="26" width="10" height="26" rx="3" fill="#7C3AED" />
          <rect x="36" y="18" width="10" height="34" rx="3" fill="#3B82F6" />
          <rect x="49" y="11" width="7" height="41" rx="3" fill="#22C55E" />
        </svg>
      );

    case 'cs-3-paths':
    case 'py-3-functions':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M14 44L30 20L50 26L42 46Z" fill="none" stroke="#64748B" strokeWidth="2.5" />
          <path d="M14 44L30 20L50 26" fill="none" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="14" cy="44" r="5.5" fill="#A855F7" />
          <circle cx="30" cy="20" r="5.5" fill="#3B82F6" />
          <circle cx="50" cy="26" r="5.5" fill="#22C55E" />
          <circle cx="42" cy="46" r="4.5" fill="#475569" />
        </svg>
      );

    case 'math-infinity':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path
            d="M20 32C20 25 26 22 32 32C38 42 44 39 44 32C44 25 38 22 32 32C26 42 20 39 20 32Z"
            fill="none"
            stroke="#60A5FA"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="20" cy="32" r="3" fill="#FACC15" />
          <circle cx="44" cy="32" r="3" fill="#FACC15" />
        </svg>
      );

    case 'graph-1-routes':
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M14 20L32 14L50 28L36 48L16 42Z" fill="none" stroke="#60A5FA" strokeWidth="2.5" />
          <path d="M14 20L36 48" stroke="#FACC15" strokeWidth="3" />
          <circle cx="14" cy="20" r="5" fill="#3B82F6" />
          <circle cx="32" cy="14" r="5" fill="#22C55E" />
          <circle cx="50" cy="28" r="5" fill="#FACC15" />
          <circle cx="36" cy="48" r="5" fill="#A855F7" />
          <circle cx="16" cy="42" r="4.5" fill="#60A5FA" />
        </svg>
      );
  }
}
