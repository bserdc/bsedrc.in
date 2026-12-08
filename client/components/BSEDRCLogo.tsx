import React from 'react';

interface LogoProps {
  className?: string;
  size?: number | string;
  showText?: boolean;
}

export const BSEDRCLogo: React.FC<LogoProps> = ({ 
  className = "w-12 h-12", 
  size, 
  showText = false 
}) => {
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      {/* Official circular emblem based on approved BSEDRC Seal */}
      <svg
        viewBox="0 0 400 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full max-w-full max-h-full shrink-0 drop-shadow-xs"
        style={size ? { width: size, height: size } : undefined}
        aria-label="बिहार राज्य शैक्षिक विकास एवं अनुसंधान परिषद् (BSEDRC) Official Logo"
      >
        {/* Outer Circular Border */}
        <circle cx="200" cy="200" r="195" fill="#FFFFFF" stroke="#0C2356" strokeWidth="8" />
        <circle cx="200" cy="200" r="184" fill="none" stroke="#0C2356" strokeWidth="3" />
        <circle cx="200" cy="200" r="142" fill="#FFFFFF" stroke="#0C2356" strokeWidth="4" />

        {/* Circular text path for top header text */}
        <defs>
          <path
            id="textPathTop"
            d="M 50 200 A 150 150 0 1 1 350 200"
            fill="none"
          />
          {/* Radial gradient for golden sun rays */}
          <radialGradient id="sunRays" cx="200" cy="120" r="90" fx="200" fy="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="70%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </radialGradient>
        </defs>

        {/* Arched Hindi Text: बिहार राज्य शैक्षणिक विकास एवं अनुसंधान परिषद */}
        <text
          fill="#0C2356"
          fontSize="23.5"
          fontWeight="900"
          fontFamily="'Noto Sans Devanagari', sans-serif"
          letterSpacing="2.8"
        >
          <textPath href="#textPathTop" startOffset="50%" textAnchor="middle">
            बिहार राज्य शैक्षणिक विकास एवं अनुसंधान परिषद
          </textPath>
        </text>

        {/* Sun Rays radiating from the Torch of Wisdom */}
        <g stroke="#F59E0B" strokeWidth="3.5" opacity="0.95">
          <line x1="200" y1="120" x2="200" y2="60" />
          <line x1="200" y1="120" x2="235" y2="65" />
          <line x1="200" y1="120" x2="165" y2="65" />
          <line x1="200" y1="120" x2="265" y2="80" />
          <line x1="200" y1="120" x2="135" y2="80" />
          <line x1="200" y1="120" x2="285" y2="105" />
          <line x1="200" y1="120" x2="115" y2="105" />
          <line x1="200" y1="120" x2="295" y2="135" />
          <line x1="200" y1="120" x2="105" y2="135" />
        </g>

        {/* The Golden Torch / Jyoti of Knowledge */}
        <path
          d="M 195 125 C 190 105 200 90 200 85 C 200 90 210 105 205 125 Z"
          fill="#EF4444"
        />
        <path
          d="M 197 125 C 194 112 200 98 200 92 C 200 98 206 112 203 125 Z"
          fill="#FBBF24"
        />
        {/* Torch base */}
        <path
          d="M 188 125 L 212 125 L 208 145 L 192 145 Z"
          fill="#B45309"
          stroke="#78350F"
          strokeWidth="2"
        />

        {/* Left Laurel Leaves (Wheat & Prosperity) */}
        <g fill="#15803D" stroke="#14532D" strokeWidth="1.5">
          <ellipse cx="120" cy="115" rx="10" ry="18" transform="rotate(-35 120 115)" />
          <ellipse cx="108" cy="140" rx="10" ry="18" transform="rotate(-20 108 140)" />
          <ellipse cx="102" cy="170" rx="10" ry="18" transform="rotate(-5 102 170)" />
          <ellipse cx="105" cy="200" rx="10" ry="18" transform="rotate(15 105 200)" />
          <ellipse cx="118" cy="225" rx="10" ry="18" transform="rotate(35 118 225)" />
        </g>

        {/* Right Laurel Leaves */}
        <g fill="#15803D" stroke="#14532D" strokeWidth="1.5">
          <ellipse cx="280" cy="115" rx="10" ry="18" transform="rotate(35 280 115)" />
          <ellipse cx="292" cy="140" rx="10" ry="18" transform="rotate(20 292 140)" />
          <ellipse cx="298" cy="170" rx="10" ry="18" transform="rotate(5 298 170)" />
          <ellipse cx="295" cy="200" rx="10" ry="18" transform="rotate(-15 295 200)" />
          <ellipse cx="282" cy="225" rx="10" ry="18" transform="rotate(-35 282 225)" />
        </g>

        {/* Center Study Table with 3 Students */}
        {/* Wooden Study Desk */}
        <path
          d="M 125 210 L 275 210 L 270 240 L 130 240 Z"
          fill="#D97706"
          stroke="#92400E"
          strokeWidth="3"
        />
        <rect x="135" y="240" width="12" height="20" fill="#92400E" />
        <rect x="253" y="240" width="12" height="20" fill="#92400E" />

        {/* Open Books on Table */}
        <path
          d="M 165 210 C 180 205 195 208 200 215 C 205 208 220 205 235 210 L 230 226 C 215 221 205 224 200 230 C 195 224 185 221 170 226 Z"
          fill="#FFFFFF"
          stroke="#0C2356"
          strokeWidth="2"
        />

        {/* Student 1 (Left - Boy in School Uniform) */}
        <circle cx="160" cy="165" r="16" fill="#FBBF24" />
        <path d="M 148 158 C 150 148 170 148 172 158 Z" fill="#1E293B" />
        <path d="M 145 185 L 175 185 L 170 210 L 150 210 Z" fill="#FFFFFF" stroke="#0C2356" strokeWidth="2" />
        <rect x="156" y="185" width="8" height="20" fill="#1D4ED8" />

        {/* Student 2 (Middle - Girl in School Uniform) */}
        <circle cx="200" cy="160" r="16" fill="#FBBF24" />
        <path d="M 186 156 C 188 142 212 142 214 156 C 216 166 210 170 186 166 Z" fill="#475569" />
        <path d="M 185 180 L 215 180 L 210 210 L 190 210 Z" fill="#1D4ED8" stroke="#0C2356" strokeWidth="2" />
        <polygon points="196,180 204,180 202,195 198,195" fill="#FFFFFF" />

        {/* Student 3 (Right - Boy in School Uniform) */}
        <circle cx="240" cy="165" r="16" fill="#FBBF24" />
        <path d="M 228 158 C 230 148 250 148 252 158 Z" fill="#1E293B" />
        <path d="M 225 185 L 255 185 L 250 210 L 230 210 Z" fill="#FFFFFF" stroke="#0C2356" strokeWidth="2" />
        <rect x="236" y="185" width="8" height="20" fill="#1D4ED8" />

        {/* Left Badge: Graduation Cap & Degree */}
        <circle cx="38" cy="235" r="24" fill="#FFFFFF" stroke="#0C2356" strokeWidth="2.5" />
        <polygon points="38,222 52,228 38,234 24,228" fill="#0C2356" />
        <rect x="36" y="234" width="4" height="8" fill="#B45309" />
        <ellipse cx="44" cy="242" rx="6" ry="3" fill="#D97706" />

        {/* Right Badge: Analytical Search / Growth Chart */}
        <circle cx="362" cy="235" r="24" fill="#FFFFFF" stroke="#0C2356" strokeWidth="2.5" />
        <circle cx="360" cy="233" r="11" fill="none" stroke="#0C2356" strokeWidth="3" />
        <line x1="368" y1="241" x2="378" y2="251" stroke="#0C2356" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="354" y="233" width="3" height="6" fill="#3B82F6" />
        <rect x="359" y="229" width="3" height="10" fill="#10B981" />
        <rect x="364" y="225" width="3" height="14" fill="#F59E0B" />

        {/* Center Banner: ★ BRSV & RCT ★ */}
        <text
          x="200"
          y="285"
          fill="#0C2356"
          fontSize="30"
          fontWeight="900"
          fontFamily="system-ui, sans-serif"
          textAnchor="middle"
          letterSpacing="2"
        >
          <tspan fill="#F97316">★ </tspan>
          BRSV &amp; RCT
          <tspan fill="#F97316"> ★</tspan>
        </text>

        {/* Bihar State Map Silhouette in Cyan */}
        <path
          d="M 180 294 C 185 292 195 295 200 293 C 208 296 215 292 220 295 C 224 300 222 308 218 312 C 210 315 195 315 185 311 C 180 305 178 298 180 294 Z"
          fill="#38BDF8"
          stroke="#0284C7"
          strokeWidth="1.5"
        />

        {/* Bottom Ribbon for "मधेपुरा ( बिहार )" */}
        <path
          d="M 68 300 L 98 322 L 68 344 L 105 338 L 130 355 L 200 375 L 270 355 L 295 338 L 332 344 L 302 322 L 332 300 L 290 312 L 200 326 L 110 312 Z"
          fill="#0C2356"
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />

        {/* Text on Bottom Ribbon */}
        <text
          x="200"
          y="352"
          fill="#FFFFFF"
          fontSize="24"
          fontWeight="900"
          fontFamily="'Noto Sans Devanagari', sans-serif"
          textAnchor="middle"
          letterSpacing="2"
        >
          मधेपुरा ( बिहार )
        </text>
      </svg>

      {showText && (
        <div className="flex flex-col">
          <span className="font-extrabold text-slate-900 text-sm md:text-base leading-tight">
            बिहार राज्य शैक्षिक विकास एवं अनुसंधान परिषद्
          </span>
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            BSEDRC · Madhepura (Bihar)
          </span>
        </div>
      )}
    </div>
  );
};
