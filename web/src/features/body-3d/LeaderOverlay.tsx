import type { RefObject } from 'react';
import { createPortal } from 'react-dom';
import type { LeaderElements } from './useLeaderLine';

// Portalled to <body>: the stage panel's backdrop-filter would otherwise
// become the containing block for this fixed-position overlay.
export function LeaderOverlay({ leader }: { leader: RefObject<LeaderElements> }) {
  return createPortal(
    <svg aria-hidden className="pointer-events-none fixed inset-0 z-20 h-dvh w-dvw overflow-visible">
      <g style={{ opacity: 0 }}>
        <polyline
          ref={(el) => {
            leader.current.line = el;
          }}
          pathLength={1}
          strokeDasharray="1"
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={1.5}
          strokeLinejoin="round"
          style={{ filter: 'drop-shadow(0 0 4px var(--color-accent))' }}
        />
        <circle
          ref={(el) => {
            leader.current.dot = el;
          }}
          r={4}
          fill="var(--color-ink-950)"
          stroke="var(--color-accent)"
          strokeWidth={2}
          className="leader-dot"
        />
        <circle
          ref={(el) => {
            leader.current.end = el;
          }}
          r={3}
          fill="var(--color-accent)"
        />
      </g>
    </svg>,
    document.body,
  );
}
