import { TableThemeId } from '@/src/lib/theme/themes';

interface TableBackdropProps {
  theme: TableThemeId;
}

function LaurelWreathSvg({ idSuffix }: { idSuffix: string }) {
  return (
    <g
      fill={`url(#gold-grad-${idSuffix})`}
      stroke={`url(#gold-grad-${idSuffix})`}
      strokeWidth="0.6"
    >
      {/* Left laurel branch */}
      <path
        d="M100 162 C68 152, 46 126, 48 92 C50 66, 66 48, 82 38"
        fill="none"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {[
        { x: 76, y: 150, rot: -18 },
        { x: 64, y: 137, rot: -32 },
        { x: 55, y: 121, rot: -48 },
        { x: 50, y: 103, rot: -65 },
        { x: 51, y: 85, rot: -82 },
        { x: 57, y: 68, rot: -102 },
        { x: 67, y: 53, rot: -120 },
      ].map((leaf, i) => (
        <ellipse
          key={`l-${i}`}
          cx={leaf.x}
          cy={leaf.y}
          rx="9"
          ry="4.2"
          transform={`rotate(${leaf.rot} ${leaf.x} ${leaf.y})`}
        />
      ))}

      {/* Right laurel branch */}
      <path
        d="M140 162 C172 152, 194 126, 192 92 C190 66, 174 48, 158 38"
        fill="none"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {[
        { x: 164, y: 150, rot: 18 },
        { x: 176, y: 137, rot: 32 },
        { x: 185, y: 121, rot: 48 },
        { x: 190, y: 103, rot: 65 },
        { x: 189, y: 85, rot: 82 },
        { x: 183, y: 68, rot: 102 },
        { x: 173, y: 53, rot: 120 },
      ].map((leaf, i) => (
        <ellipse
          key={`r-${i}`}
          cx={leaf.x}
          cy={leaf.y}
          rx="9"
          ry="4.2"
          transform={`rotate(${leaf.rot} ${leaf.x} ${leaf.y})`}
        />
      ))}

      {/* Bottom cross stem */}
      <path
        d="M104 166 L136 158 M136 166 L104 158"
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  );
}

function CrownSvg({
  idSuffix,
  x = 120,
  y = 66,
  scale = 1,
}: {
  idSuffix: string;
  x?: number;
  y?: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path
        d="M-34 14 L-40 -14 L-18 -2 L0 -24 L18 -2 L40 -14 L34 14 Z"
        fill={`url(#gold-grad-${idSuffix})`}
        stroke="#fff3c4"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <rect
        x="-34"
        y="14"
        width="68"
        height="8"
        rx="2.5"
        fill={`url(#gold-grad-${idSuffix})`}
        stroke="#fff3c4"
        strokeWidth="1"
      />
      <circle cx="-40" cy="-16" r="3" fill="#fde68a" />
      <circle cx="0" cy="-26" r="3.6" fill="#fef3c7" />
      <circle cx="40" cy="-16" r="3" fill="#fde68a" />
      <circle cx="0" cy="4" r="3" fill="#7c2d12" opacity="0.45" />
    </g>
  );
}

function CornerGoldCards({ side }: { side: 'left' | 'right' }) {
  const isLeft = side === 'left';
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute -bottom-5 ${
        isLeft ? '-left-4 rotate-12' : '-right-4 -rotate-12'
      } opacity-65`}
    >
      <div className="relative h-24 w-24 @3xl/stage:h-28 @3xl/stage:w-28">
        <div
          className={`absolute bottom-0 ${
            isLeft ? 'left-0 -rotate-12' : 'right-0 rotate-12'
          } flex h-20 w-14 items-center justify-center rounded-lg border border-amber-400/65 bg-gradient-to-br from-[#1b1228] to-[#0b0614] shadow-lg`}
        >
          <span className="text-xl text-amber-400/80">♠</span>
        </div>
        <div
          className={`absolute bottom-1 ${
            isLeft ? 'left-7 rotate-12' : 'right-7 -rotate-12'
          } flex h-20 w-14 items-center justify-center rounded-lg border border-amber-400/75 bg-gradient-to-br from-[#1f1330] to-[#0b0614] shadow-lg`}
        >
          <span className="text-xl text-amber-300/85">♥</span>
        </div>
      </div>
    </div>
  );
}

export function TableBackdrop({ theme }: TableBackdropProps) {
  if (theme === 'wood') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="absolute inset-2 rounded-[2.2rem] border border-amber-400/15 shadow-[inset_0_0_50px_rgba(0,0,0,0.55)] @3xl/stage:inset-4" />
      </div>
    );
  }

  if (theme === 'violet') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* Subtle embossed suit watermark across velvet */}
        <svg className="absolute inset-0 h-full w-full opacity-[0.07]">
          <defs>
            <pattern
              id="violet-suits"
              width="96"
              height="96"
              patternUnits="userSpaceOnUse"
            >
              <text x="16" y="34" fontSize="22" fill="#e9d5ff">
                ♠
              </text>
              <text x="62" y="34" fontSize="20" fill="#e9d5ff">
                ♥
              </text>
              <text x="62" y="80" fontSize="22" fill="#e9d5ff">
                ♣
              </text>
              <text x="16" y="80" fontSize="20" fill="#e9d5ff">
                ♦
              </text>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#violet-suits)" />
        </svg>

        {/* Gold oval casino rail */}
        <div className="absolute inset-3 rounded-[46%_46%_46%_46%/50%_50%_50%_50%] border-[2px] border-amber-400/60 shadow-[0_0_32px_rgba(245,158,11,0.32),inset_0_0_50px_rgba(10,3,22,0.75)] @3xl/stage:inset-5" />
        <div className="absolute inset-4 rounded-[46%_46%_46%_46%/50%_50%_50%_50%] border border-amber-200/25 @3xl/stage:inset-6" />

        {/* Subtle black-and-gold decorative cards in outer bottom corners */}
        <CornerGoldCards side="left" />
        <CornerGoldCards side="right" />

        {/* Centerpiece: crowned gold spade & laurel wreath */}
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            viewBox="0 0 240 200"
            className="h-[58%] max-h-[15rem] w-auto opacity-[0.42] drop-shadow-[0_0_24px_rgba(245,185,60,0.4)] @3xl/stage:max-h-[18rem]"
          >
            <defs>
              <linearGradient
                id="gold-grad-violet"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="48%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#a16207" />
              </linearGradient>
            </defs>
            <LaurelWreathSvg idSuffix="violet" />
            {/* Spade body */}
            <path
              d="M120 68 C104 90, 82 104, 82 122 C82 135, 93 144, 105 144 C112 144, 117 140, 120 135 C123 140, 128 144, 135 144 C147 144, 158 135, 158 122 C158 104, 136 90, 120 68 Z"
              fill="url(#gold-grad-violet)"
              opacity="0.82"
            />
            <path
              d="M116 135 L110 155 L130 155 L124 135 Z"
              fill="url(#gold-grad-violet)"
              opacity="0.82"
            />
            <CrownSvg idSuffix="violet" x={120} y={56} scale={0.78} />
          </svg>
        </div>
      </div>
    );
  }

  if (theme === 'obsidian') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* Fine obsidian leather texture */}
        <svg className="absolute inset-0 h-full w-full opacity-[0.12]">
          <defs>
            <pattern
              id="obsidian-grain"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="4" cy="6" r="0.8" fill="#fbbf24" opacity="0.25" />
              <circle cx="16" cy="14" r="0.7" fill="#ffffff" opacity="0.16" />
              <circle cx="10" cy="20" r="0.6" fill="#fbbf24" opacity="0.2" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#obsidian-grain)" />
        </svg>

        {/* Gold oval casino rail */}
        <div className="absolute inset-3 rounded-[46%_46%_46%_46%/50%_50%_50%_50%] border-[2px] border-amber-400/70 shadow-[0_0_34px_rgba(245,158,11,0.34),inset_0_0_60px_rgba(0,0,0,0.85)] @3xl/stage:inset-5" />
        <div className="absolute inset-4 rounded-[46%_46%_46%_46%/50%_50%_50%_50%] border border-amber-200/30 @3xl/stage:inset-6" />

        {/* Gold suit corner filigree */}
        <div className="absolute bottom-3 left-5 flex items-end gap-2 text-2xl text-amber-400/35 @3xl/stage:text-3xl">
          <span className="-rotate-12">♣</span>
          <span className="text-lg rotate-12">♦</span>
        </div>
        <div className="absolute bottom-3 right-5 flex items-end gap-2 text-2xl text-amber-400/35 @3xl/stage:text-3xl">
          <span className="text-lg -rotate-12">♦</span>
          <span className="rotate-12">♠</span>
        </div>

        {/* Centerpiece: Royal gold crown & laurel wreath */}
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            viewBox="0 0 240 200"
            className="h-[58%] max-h-[15rem] w-auto opacity-[0.46] drop-shadow-[0_0_26px_rgba(250,204,21,0.45)] @3xl/stage:max-h-[18rem]"
          >
            <defs>
              <linearGradient
                id="gold-grad-obsidian"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="45%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#92400e" />
              </linearGradient>
            </defs>
            <LaurelWreathSvg idSuffix="obsidian" />
            <CrownSvg idSuffix="obsidian" x={120} y={102} scale={1.15} />
          </svg>
        </div>
      </div>
    );
  }

  // Cyber Neon theme
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Ambient cyan & violet corner glows */}
      <div className="absolute -left-16 -top-16 h-64 w-64 rounded-full bg-cyan-500/20 blur-3xl" />
      <div className="absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-violet-600/25 blur-3xl" />

      {/* Hexagonal grid overlay */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.18]">
        <defs>
          <pattern
            id="neon-hex-grid"
            width="48"
            height="41.57"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M12 0 L36 0 L48 20.78 L36 41.57 L12 41.57 L0 20.78 Z"
              fill="none"
              stroke="#22d3ee"
              strokeWidth="0.7"
              strokeOpacity="0.55"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#neon-hex-grid)" />
      </svg>

      {/* Neon cyan/violet perimeter frame */}
      <div className="absolute inset-2.5 rounded-3xl border border-cyan-400/55 shadow-[0_0_24px_rgba(34,211,238,0.32),inset_0_0_28px_rgba(139,92,246,0.22)] @3xl/stage:inset-4" />
      <div className="absolute inset-3.5 rounded-[1.25rem] border border-violet-400/30 @3xl/stage:inset-5" />

      {/* Centerpiece: Faceted electric neon spade */}
      <div className="absolute inset-0 flex items-center justify-center">
        <svg
          viewBox="0 0 220 220"
          className="h-[58%] max-h-[15rem] w-auto opacity-[0.52] drop-shadow-[0_0_24px_rgba(34,211,238,0.65)] @3xl/stage:max-h-[18rem]"
        >
          <defs>
            <linearGradient
              id="neon-spade-stroke"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#67e8f9" />
              <stop offset="55%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
            <radialGradient id="neon-spade-fill" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.35" />
              <stop offset="70%" stopColor="#3b82f6" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#6d28d9" stopOpacity="0.06" />
            </radialGradient>
          </defs>

          {/* Outer geometric web lines */}
          <g stroke="#22d3ee" strokeWidth="0.8" strokeOpacity="0.35">
            <line x1="110" y1="22" x2="40" y2="95" />
            <line x1="110" y1="22" x2="180" y2="95" />
            <line x1="35" y1="138" x2="185" y2="138" />
            <line x1="110" y1="36" x2="110" y2="178" />
          </g>

          {/* Main glowing neon spade silhouette */}
          <path
            d="M110 36 C82 76, 46 102, 46 132 C46 154, 64 170, 84 170 C96 170, 105 163, 110 155 C115 163, 124 170, 136 170 C156 170, 174 154, 174 132 C174 102, 138 76, 110 36 Z"
            fill="url(#neon-spade-fill)"
            stroke="url(#neon-spade-stroke)"
            strokeWidth="3.2"
          />
          <path
            d="M104 156 L94 188 L126 188 L116 156 Z"
            fill="url(#neon-spade-fill)"
            stroke="url(#neon-spade-stroke)"
            strokeWidth="2.8"
          />
          {/* Crystal facet internal edges */}
          <path
            d="M110 48 L82 118 L110 148 L138 118 Z M82 118 L52 132 M138 118 L168 132"
            fill="none"
            stroke="#a5f3fc"
            strokeWidth="1.2"
            strokeOpacity="0.65"
          />
        </svg>
      </div>
    </div>
  );
}
