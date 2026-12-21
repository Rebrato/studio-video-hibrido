import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_OUT, PALETTE, alpha } from "../theme";
import type { PrismScene as PrismCue } from "../types";
import { localFrame } from "../time";
import { SceneTextBlock } from "./primitives";

const TONE: Record<string, string> = { teal: "#2E8A9C", gold: PALETTE.gold, bronze: "#C08A45" };

/**
 * Prisma autoral da série: um feixe creme entra pela esquerda e se divide em feixes
 * na paleta (azul-petróleo, dourado, bronze), cada um acendendo com a narração.
 */
export const PrismScene: React.FC<{ scene: PrismCue; durationInFrames: number }> = ({ scene, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const progress = frame / durationInFrames;
  const inBeam = interpolate(frame, [fps * 0.3, fps * 1.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const pushIn = interpolate(progress, [0, 1], [1, 1.05]);
  // Prisma vertical autoral: a luz desce do alto, atravessa o cristal e se abre em feixes para baixo.
  const A = { x: 540, y: 200 };
  const B = { x: 370, y: 470 };
  const C = { x: 710, y: 470 };
  const hitTop = { x: 540, y: 250 };
  const exitBottom = { x: 540, y: 470 };
  const n = scene.beams.length;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ top: 380, height: 800, transform: `scale(${pushIn})` }}>
        <svg viewBox="0 0 1080 800" width={1080} height={800}>
          <defs>
            <linearGradient id="prismFill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#1F5A68" />
              <stop offset="1" stopColor={PALETTE.bgDeep} />
            </linearGradient>
            <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          {/* Feixe de entrada: desce do topo até o vértice do prisma */}
          <line x1={540} y1={-40} x2={540} y2={-40 + (hitTop.y + 40) * inBeam} stroke={alpha(PALETTE.cream, 0.35)} strokeWidth={22} filter="url(#soft)" />
          <line x1={540} y1={-40} x2={540} y2={-40 + (hitTop.y + 40) * inBeam} stroke={PALETTE.cream} strokeWidth={5} strokeLinecap="round" />
          {/* Feixes de saída: abrem em leque para baixo, um por parte da mente */}
          {scene.beams.map((b, i) => {
            const from = localFrame(b.at, scene.start);
            const p = interpolate(frame, [from, from + fps * 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
            if (p <= 0) return null;
            const deg = 90 + (i - (n - 1) / 2) * 24;
            const angle = deg * (Math.PI / 180);
            const len = 330 * p;
            const ex = exitBottom.x + Math.cos(angle) * len;
            const ey = exitBottom.y + Math.sin(angle) * len;
            const pulse = 0.85 + 0.15 * Math.sin(t * 2 + i);
            const color = TONE[b.tone ?? "gold"];
            return (
              <g key={i} opacity={pulse}>
                <line x1={exitBottom.x} y1={exitBottom.y} x2={ex} y2={ey} stroke={alpha(color, 0.45)} strokeWidth={34} filter="url(#soft)" />
                <line x1={exitBottom.x} y1={exitBottom.y} x2={ex} y2={ey} stroke={color} strokeWidth={10} strokeLinecap="round" />
                <circle cx={ex} cy={ey} r={14 * p} fill={color} filter="url(#soft)" />
              </g>
            );
          })}
          {/* Luz interna do prisma */}
          <polygon points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`} fill="url(#prismFill)" opacity={0.96} />
          <polygon points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`} fill="none" stroke={alpha(PALETTE.gold, 0.85)} strokeWidth={3} strokeLinejoin="round" />
          <circle cx={540} cy={380} r={30 + 6 * Math.sin(t * 1.5)} fill={alpha(PALETTE.gold, 0.25 * inBeam)} filter="url(#soft)" />
          <line x1={hitTop.x} y1={hitTop.y} x2={exitBottom.x} y2={exitBottom.y} stroke={alpha(PALETTE.cream, 0.5 * inBeam)} strokeWidth={10} filter="url(#soft)" />
        </svg>
      </AbsoluteFill>
      <SceneTextBlock sceneStart={scene.start} title={scene.title} top={300} />
      <SceneTextBlock sceneStart={scene.start} subtitle={scene.subtitle} captions={scene.captions} pills={scene.pills} top={1180} />
    </AbsoluteFill>
  );
};
