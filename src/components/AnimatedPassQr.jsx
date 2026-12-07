import { useMemo } from "react";
import BmtcLogo from "./BmtcLogo";

const N = 29; // modules per side
const FRAMES = 4; // GIF-like frames
const MID = Math.floor(N / 2);
const LOGO_HALF = 2; // clears a 5x5 module area, right up to the badge edge

const inFinderZone = (r, c) =>
  (r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8);
const inLogoZone = (r, c) =>
  Math.abs(r - MID) <= LOGO_HALF && Math.abs(c - MID) <= LOGO_HALF;

const finderPath = (x, y) =>
  `M${x} ${y}h7v7h-7z M${x + 1} ${y + 1}h5v5h-5z M${x + 2} ${y + 2}h3v3h-3z`;

// Deterministic PRNG so the pattern is stable between renders
function makeRng(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function buildQr(seed = 760006) {
  const rand = makeRng(seed);

  const base = [];
  const volatile = [];
  for (let r = 0; r < N; r++) {
    base.push([]);
    volatile.push([]);
    for (let c = 0; c < N; c++) {
      base[r].push(rand() > 0.5);
      volatile[r].push(rand() < 0.15); // ~15% of modules shift between frames
    }
  }

  const frames = Array.from({ length: FRAMES }, () => {
    let d = "";
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (inFinderZone(r, c) || inLogoZone(r, c)) continue;
        const on = volatile[r][c] ? rand() > 0.5 : base[r][c];
        if (on) d += `M${c} ${r}h1v1h-1z`;
      }
    }
    return d;
  });

  const finders = [
    finderPath(0, 0),
    finderPath(N - 7, 0),
    finderPath(0, N - 7),
  ].join(" ");

  return { frames, finders };
}

export default function AnimatedPassQr() {
  const { frames, finders } = useMemo(() => buildQr(), []);

  return (
    <div className="mt-3 flex w-full justify-center">
      <div className="relative aspect-square w-[min(56vw,196px)] bg-white p-1.5">
        {/* QR modules */}
        <svg
          viewBox={`0 0 ${N} ${N}`}
          className="block h-full w-full"
          shapeRendering="crispEdges"
          role="img"
          aria-label="Pass QR code"
        >
          <rect width={N} height={N} fill="#fff" />

          {/* Animated data frames (loop like a GIF) */}
          {frames.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="#000"
              className={`qr-frame qr-frame-${i}`}
            />
          ))}

          {/* Static finder squares (never animate) */}
          <path d={finders} fill="#000" fillRule="evenodd" />
        </svg>

        {/* Small centred logo badge */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="rounded-full bg-white p-1 shadow-sm">
            <BmtcLogo size={24} />
          </div>
        </div>
      </div>
    </div>
  );
}