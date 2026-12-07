import React from "react";

export type ArtVariant = "candle" | "dropper" | "ribbon" | "card" | "vase";

interface BotanicalArtProps {
  variant: string | null | undefined;
  className?: string;
}

const strokeProps = {
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function BotanicalArt({
  variant,
  className = "h-full w-full",
}: BotanicalArtProps) {
  return (
    <svg
      viewBox="0 0 200 240"
      className={className}
      role="img"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="florea-liquid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d6e8cb" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#8fae83" stopOpacity="0.14" />
        </linearGradient>
        <radialGradient id="florea-glow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#cfe4c2" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#cfe4c2" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="200" height="240" fill="url(#florea-glow)" />

      {/* delicate concentric framing arcs shared by all variants */}
      <circle
        cx="100"
        cy="118"
        r="70"
        fill="none"
        stroke="#cfe2c4"
        strokeOpacity="0.14"
        {...strokeProps}
        strokeWidth="0.9"
      />
      <circle
        cx="100"
        cy="118"
        r="53"
        fill="none"
        stroke="#cfe2c4"
        strokeOpacity="0.08"
        {...strokeProps}
        strokeWidth="0.8"
        strokeDasharray="2 7"
      />

      <g stroke="#d7e8cd" strokeWidth="1.5" fill="none">
        {variant === "candle" && (
          <g>
            {/* flame */}
            <path
              d="M100 58c7 9 11 14 11 21a11 11 0 1 1-22 0c0-7 4-12 11-21Z"
              fill="url(#florea-liquid)"
              {...strokeProps}
            />
            <path d="M100 78c3 4 4 6 4 9a4 4 0 0 1-8 0c0-3 1-5 4-9Z" {...strokeProps} strokeWidth="1.1" />
            {/* wick */}
            <path d="M100 96v10" {...strokeProps} strokeWidth="1.3" />
            {/* ceramic vessel */}
            <path
              d="M74 110h52l-5 62a10 10 0 0 1-10 9H89a10 10 0 0 1-10-9l-5-62Z"
              fill="url(#florea-liquid)"
              {...strokeProps}
            />
            <path d="M74 110h52" {...strokeProps} strokeWidth="1.8" />
            <path d="M84 128c10 5 22 5 32 0" strokeOpacity="0.35" {...strokeProps} />
            <path d="M86 146h28" strokeOpacity="0.22" {...strokeProps} />
            {/* lavender sprigs */}
            <path d="M148 152c6-14 10-24 6-36" {...strokeProps} strokeWidth="1.2" />
            <path d="M150 138c5-3 8-3 11-1M147 128c-5-2-7-4-8-7M151 121c4-3 7-3 10-2" {...strokeProps} strokeWidth="1" />
          </g>
        )}

        {variant === "dropper" && (
          <g>
            {/* dropper bottle */}
            <rect
              x="76"
              y="104"
              width="48"
              height="66"
              rx="10"
              fill="url(#florea-liquid)"
              {...strokeProps}
            />
            <path d="M88 104V92h24v12" {...strokeProps} />
            <rect x="94" y="80" width="12" height="12" rx="3" {...strokeProps} />
            <path d="M100 66v14" {...strokeProps} strokeWidth="1.2" />
            <path
              d="M100 40c4 7 7 10 7 14a7 7 0 1 1-14 0c0-4 3-7 7-14Z"
              fill="url(#florea-liquid)"
              {...strokeProps}
            />
            <path d="M84 122h32M84 134h32M84 146h20" strokeOpacity="0.3" {...strokeProps} strokeWidth="1" />
            {/* falling droplets */}
            <path d="M140 92c3 5 5 7 5 10a5 5 0 0 1-10 0c0-3 2-5 5-10Z" {...strokeProps} strokeWidth="1.1" />
            <path d="M58 126c2.5 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1.5-5 4-8Z" {...strokeProps} strokeWidth="1.1" />
            <path d="M62 158c-8-6-11-14-9-23 8 3 12 9 12 17" {...strokeProps} strokeWidth="1.1" />
          </g>
        )}

        {variant === "ribbon" && (
          <g>
            <path
              d="M100 96c-22-22-52-16-52 6 0 24 34 26 52 10 18 16 52 14 52-10 0-22-30-28-52-6Z"
              fill="url(#florea-liquid)"
              {...strokeProps}
            />
            <circle cx="100" cy="114" r="9" {...strokeProps} strokeWidth="1.3" />
            <path d="M94 122c-6 18-14 32-26 46" {...strokeProps} />
            <path d="M106 122c6 18 14 32 26 46" {...strokeProps} />
            <path d="M92 104c-8-6-16-8-24-7M108 104c8-6 16-8 24-7" strokeOpacity="0.35" {...strokeProps} strokeWidth="1" />
            <path d="M76 168c5-3 8-3 12-1M124 168c-5-3-8-3-12-1" strokeOpacity="0.4" {...strokeProps} strokeWidth="1" />
          </g>
        )}

        {variant === "card" && (
          <g>
            <path
              d="M62 96h76v70H62z"
              fill="url(#florea-liquid)"
              {...strokeProps}
            />
            <path d="M62 96l38 34 38-34" {...strokeProps} strokeWidth="1.2" />
            <path d="M80 142c8-16 14-24 20-26 6 2 12 10 20 26" strokeOpacity="0.5" {...strokeProps} strokeWidth="1" />
            <path d="M86 142c4-10 8-15 14-19 6 4 10 9 14 19" strokeOpacity="0.35" {...strokeProps} strokeWidth="0.9" />
            <path d="M138 82c8-10 18-12 26-6-2 10-11 16-22 14" {...strokeProps} strokeWidth="1.1" />
            <path d="M144 84c-2 10-8 16-16 18" strokeOpacity="0.4" {...strokeProps} strokeWidth="1" />
          </g>
        )}

        {variant === "vase" && (
          <g>
            <path
              d="M84 130h32c0 14 10 22 10 34a14 14 0 0 1-14 14H88a14 14 0 0 1-14-14c0-12 10-20 10-34Z"
              fill="url(#florea-liquid)"
              {...strokeProps}
            />
            <path d="M84 130h32" {...strokeProps} strokeWidth="1.7" />
            <path d="M100 130V70" {...strokeProps} strokeWidth="1.2" />
            <path
              d="M100 96c-12-4-18-12-18-24 12 0 18 8 18 20M100 84c10-4 15-11 15-21-10 0-15 7-15 18"
              {...strokeProps}
              strokeWidth="1.15"
            />
            <path
              d="M100 64c-4-7-4-14 0-20 4 6 4 13 0 20Z"
              fill="url(#florea-liquid)"
              {...strokeProps}
              strokeWidth="1.05"
            />
          </g>
        )}
      </g>
    </svg>
  );
}
