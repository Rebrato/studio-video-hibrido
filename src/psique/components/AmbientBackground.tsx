import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETTE, alpha } from "../theme";

const CYCLE_SECONDS = 15;

/** Fundo espresso com duas luzes radiais orgânicas (ciclo de 15 s) + film grain global. */
export const AmbientBackground: React.FC<{ goldOpacity?: number; tealOpacity?: number }> = ({ goldOpacity = 0.07, tealOpacity = 0.1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (frame / fps / CYCLE_SECONDS) * Math.PI * 2;
  const goldX = 32 + 14 * Math.sin(t);
  const goldY = 30 + 10 * Math.cos(t * 0.8);
  const tealX = 70 + 12 * Math.cos(t + 1.3);
  const tealY = 66 + 12 * Math.sin(t * 0.9 + 0.6);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 90% at 50% 40%, ${PALETTE.bgPrimary} 0%, ${PALETTE.bgPrimary} 45%, ${PALETTE.bgDeep} 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle 760px at ${goldX}% ${goldY}%, ${alpha(PALETTE.gold, goldOpacity)}, transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle 820px at ${tealX}% ${tealY}%, ${alpha(PALETTE.teal, tealOpacity * 2.2)}, transparent 72%)`, opacity: 0.45 }} />
    </AbsoluteFill>
  );
};

/** Grão de filme fino por cima de tudo (funde ilustração e texto no mesmo plano). */
export const FilmGrain: React.FC<{ opacity?: number }> = ({ opacity = 0.035 }) => {
  const frame = useCurrentFrame();
  const seed = frame % 12;
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <filter id={`psique-grain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#psique-grain-${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};
