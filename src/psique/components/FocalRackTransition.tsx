import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_OUT, PALETTE, alpha } from "../theme";

export const FOCAL_RACK_SECONDS = 0.45;

/**
 * Transição proprietária entre cenas (sem crossfade): a cena que sai ganha desfoque 0→18px,
 * escala 1.00→1.06 e um "warm bloom" dourado; a próxima entra saindo do desfoque 18→0px.
 */
export const FocalRackTransition: React.FC<{
  children: React.ReactNode;
  durationInFrames: number;
  enter: boolean;
  exit: boolean;
}> = ({ children, durationInFrames, enter, exit }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = Math.max(1, Math.round(FOCAL_RACK_SECONDS * fps));
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT } as const;

  const inP = enter ? interpolate(frame, [0, T], [1, 0], clamp) : 0;
  const outP = exit ? interpolate(frame, [durationInFrames - T, durationInFrames], [0, 1], { ...clamp, easing: (x: number) => x * x }) : 0;

  const blur = 18 * Math.max(inP, outP);
  const scale = 1 + 0.06 * outP + 0.02 * inP;
  const bloom = 0.2 * Math.max(inP, outP);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: blur > 0.05 ? `blur(${blur}px)` : undefined, transform: `scale(${scale})` }}>{children}</AbsoluteFill>
      {bloom > 0.002 ? (
        <AbsoluteFill style={{ background: `radial-gradient(circle 900px at 50% 45%, ${alpha(PALETTE.gold, bloom)}, transparent 75%)`, mixBlendMode: "screen" }} />
      ) : null}
    </AbsoluteFill>
  );
};
