import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS, PALETTE, SOFT_SPRING, TYPE, alpha, type PaletteTone } from "../theme";

/** Cápsula editorial translúcida com borda na cor da categoria e entrada em spring. */
export const EditorialPill: React.FC<{
  label: string;
  tone: PaletteTone;
  /** Frame local de entrada. */
  from?: number;
  until?: number;
  size?: number;
  /** 0–1: brilho extra (ex.: destaque sincronizado). */
  glow?: number;
}> = ({ label, tone, from = 0, until, size = TYPE.pill.size, glow = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - from, fps, config: SOFT_SPRING });
  const exit = until === undefined ? 1 : interpolate(frame, [until - 10, until], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p = enter * exit;
  if (p <= 0.001) return null;
  const border = PALETTE[tone];
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: `${size * 0.36}px ${size * 0.9}px`,
        borderRadius: 999,
        background: "rgba(24, 21, 17, 0.78)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        border: `1.5px solid ${border}`,
        boxShadow: `0 10px 30px ${alpha(PALETTE.bgDeep, 0.55)}, 0 0 ${18 + 30 * glow}px ${alpha(border, 0.18 + 0.35 * glow)}`,
        color: PALETTE.cream,
        fontFamily: FONTS.sans,
        fontSize: size,
        fontWeight: TYPE.pill.weight,
        letterSpacing: 0.4,
        whiteSpace: "nowrap",
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [18, 0])}px) scale(${interpolate(p, [0, 1], [0.92, 1])})`,
      }}
    >
      {label}
    </div>
  );
};
