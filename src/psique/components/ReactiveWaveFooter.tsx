import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETTE, SAFE_ZONE, alpha } from "../theme";

const W = 1080;

const wavePath = (t: number, baseY: number, amp: number, freq: number, phase: number, close: boolean, h: number) => {
  const pts: string[] = [];
  for (let x = 0; x <= W; x += 20) {
    const y = baseY + amp * Math.sin((x / W) * Math.PI * 2 * freq + t + phase) + amp * 0.35 * Math.sin((x / W) * Math.PI * 5 * freq - t * 1.3 + phase);
    pts.push(`${x === 0 ? "M" : "L"}${x},${y.toFixed(2)}`);
  }
  return close ? `${pts.join(" ")} L${W},${h} L0,${h} Z` : pts.join(" ");
};

/** Rodapé proprietário: onda azul-petróleo + duas linhas finas (dourada e creme) em ondulação contínua. */
export const ReactiveWaveFooter: React.FC<{ intensity?: number; opacity?: number }> = ({ intensity = 1, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (frame / fps) * 0.9;
  const h = SAFE_ZONE.footerHeight;
  const amp = 14 * intensity;
  return (
    <AbsoluteFill style={{ top: 1920 - h, height: h, opacity }}>
      <svg width={W} height={h} viewBox={`0 0 ${W} ${h}`}>
        <defs>
          <linearGradient id="psique-wave-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={PALETTE.teal} />
            <stop offset="1" stopColor={PALETTE.teal} stopOpacity="0.92" />
          </linearGradient>
        </defs>
        <path d={wavePath(t, 112, amp, 1, 0, true, h)} fill="url(#psique-wave-fill)" />
        <path d={wavePath(t, 96, amp * 0.9, 1, 0.35, false, h)} fill="none" stroke={PALETTE.gold} strokeWidth={3} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${alpha(PALETTE.gold, 0.5)})` }} />
        <path d={wavePath(t * 1.1, 104, amp * 0.8, 1, 0.9, false, h)} fill="none" stroke={PALETTE.cream} strokeWidth={1.5} strokeOpacity={0.55} />
      </svg>
    </AbsoluteFill>
  );
};
