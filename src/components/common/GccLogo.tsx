import React, { useId } from 'react';

const ARC_LETTERS: Array<{ ch: string; x: number; y: number; rot: number }> = [
  { ch: 'G', x: 22.06, y: 109.33, rot: 263.18 },
  { ch: 'O', x: 21.88, y: 92.27, rot: 275.65 },
  { ch: 'A', x: 25.34, y: 75.74, rot: 288.0 },
  { ch: 'L', x: 31.54, y: 61.58, rot: 299.3 },
  { ch: 'C', x: 46.67, y: 42.4, rot: 317.21 },
  { ch: 'O', x: 60.01, y: 32.45, rot: 329.37 },
  { ch: 'A', x: 75.38, y: 25.46, rot: 341.72 },
  { ch: 'C', x: 91.3, y: 21.98, rot: 353.64 },
  { ch: 'H', x: 107.43, y: 21.85, rot: 365.43 },
  { ch: 'I', x: 120.0, y: 24.09, rot: 374.76 },
  { ch: 'N', x: 132.03, y: 28.33, rot: 384.08 },
  { ch: 'G', x: 146.35, y: 36.64, rot: 396.19 },
  { ch: 'P', x: 164.17, y: 54.79, rot: 414.83 },
  { ch: 'A', x: 172.03, y: 68.78, rot: 426.57 },
  { ch: 'N', x: 176.94, y: 84.41, rot: 438.55 },
  { ch: 'K', x: 178.5, y: 100.47, rot: 450.34 },
  { ch: 'I', x: 177.4, y: 113.1, rot: 459.6 },
];

export function GccLogo({ size = 40 }: { size?: number }) {
  const uid = useId().replace(/:/g, '');
  const clipId = `gcc-clip-${uid}`;
  const redId = `gcc-red-${uid}`;
  const blueId = `gcc-blue-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Goal Coaching Centre Panki Emblem"
      className="shrink-0"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="100" cy="100" r="95" />
        </clipPath>
        <linearGradient id={redId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EE3515" />
          <stop offset="100%" stopColor="#D4260B" />
        </linearGradient>
        <linearGradient id={blueId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3135A8" />
          <stop offset="100%" stopColor="#22257A" />
        </linearGradient>
      </defs>

      {/* Crisp outer halo so emblem pops on both light and dark surfaces */}
      <circle cx="100" cy="100" r="98" fill="#FFFFFF" />
      <circle cx="100" cy="100" r="95.5" fill="none" stroke="#1E2258" strokeWidth="2.6" />

      {/* Split red/blue outer ring */}
      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="200" height="135" fill={`url(#${redId})`} />
        <rect x="0" y="135" width="200" height="65" fill={`url(#${blueId})`} />
      </g>

      {/* Curved bold white lettering: GOAL COACHING PANKI */}
      <g>
        {ARC_LETTERS.map((item, idx) => (
          <text
            key={`${item.ch}-${idx}`}
            x={item.x}
            y={item.y}
            transform={`rotate(${item.rot} ${item.x} ${item.y})`}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, Arial, Helvetica, sans-serif"
            fontSize="18.2"
            fontWeight="900"
          >
            {item.ch}
          </text>
        ))}
      </g>

      {/* Three white stars on bottom blue arc */}
      <polygon
        points="55.50,155.70 57.91,162.18 64.82,162.47 59.40,166.77 61.26,173.43 55.50,169.60 49.74,173.43 51.60,166.77 46.18,162.47 53.09,162.18"
        fill="#FFFFFF"
      />
      <polygon
        points="100.00,169.70 102.41,176.18 109.32,176.47 103.90,180.77 105.76,187.43 100.00,183.60 94.24,187.43 96.10,180.77 90.68,176.47 97.59,176.18"
        fill="#FFFFFF"
      />
      <polygon
        points="144.50,155.70 146.91,162.18 153.82,162.47 148.40,166.77 150.26,173.43 144.50,169.60 138.74,173.43 140.60,166.77 135.18,162.47 142.09,162.18"
        fill="#FFFFFF"
      />

      {/* Inner white circle */}
      <circle cx="100" cy="100" r="62" fill="#FFFFFF" stroke="#1E2258" strokeWidth="1.8" />

      {/* Concentric target bullseye */}
      <circle cx="100" cy="91" r="37" fill="#E32E10" />
      <circle cx="100" cy="91" r="29.5" fill="#FFFFFF" />
      <circle cx="100" cy="91" r="22" fill="#E32E10" />
      <circle cx="100" cy="91" r="14.5" fill="#FFFFFF" />
      <circle cx="100" cy="91" r="7.2" fill="#E32E10" />

      {/* Black dart/arrow hitting the bullseye */}
      <g transform="translate(100 91) rotate(-31)">
        <line
          x1="2"
          y1="1.2"
          x2="43"
          y2="1.2"
          stroke="rgba(15,23,42,0.2)"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <polygon points="0,0 7,-2.6 5.5,0 7,2.6" fill="#0F172A" />
        <line
          x1="3"
          y1="0"
          x2="44"
          y2="0"
          stroke="#0F172A"
          strokeWidth="3.1"
          strokeLinecap="round"
        />
        <path
          d="M 38.5,0 L 46,-10.5 L 59.5,-9.5 L 54.5,0 L 59.5,9.5 L 46,10.5 Z"
          fill="#0F172A"
        />
        <line x1="41" y1="0" x2="54.5" y2="0" stroke="#334155" strokeWidth="1" />
      </g>

      {/* Bold navy GCC emblem label */}
      <text
        x="100"
        y="150.5"
        textAnchor="middle"
        fill="#1E2464"
        fontFamily="Plus Jakarta Sans, Arial, Helvetica, sans-serif"
        fontSize="21.5"
        fontWeight="900"
        letterSpacing="1.2"
      >
        GCC
      </text>
    </svg>
  );
}
