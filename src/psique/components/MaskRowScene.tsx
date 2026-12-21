import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETTE, SOFT_SPRING, alpha } from "../theme";
import type { MaskRowScene as MaskRowCue } from "../types";
import { useAssets } from "../assets";
import { SceneTextBlock } from "./primitives";

const CENTER_Y = 680;
const MASK = 250;

const MaskImg: React.FC<{ src: string; size: number; aura: string; dim?: number }> = ({ src, size, aura, dim = 1 }) => {
  const { has } = useAssets();
  const feather = "radial-gradient(ellipse 50% 52% at 50% 50%, #000 62%, transparent 100%)";
  return (
    <div style={{ position: "relative", width: size, height: size * 1.12, opacity: dim }}>
      <div style={{ position: "absolute", inset: -size * 0.25, borderRadius: "50%", background: `radial-gradient(circle, ${aura}, transparent 66%)` }} />
      {has(src) ? (
        <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", WebkitMaskImage: feather, maskImage: feather }} />
      ) : null}
    </div>
  );
};

/** Máscaras soltas: fileira com auras, órbita em torno do emblema, ou destaque de uma delas com anéis. */
export const MaskRowScene: React.FC<{ scene: MaskRowCue; durationInFrames: number }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { has } = useAssets();
  const t = frame / fps;
  const n = scene.masks.length;
  const enter = (i: number) => spring({ frame: frame - i * 6, fps, config: SOFT_SPRING });
  const aura = (i: number) => alpha(i % 2 === 0 ? PALETTE.teal : PALETTE.gold, 0.4);

  let body: React.ReactNode;
  if (scene.mode === "orbit") {
    const R = 300;
    body = (
      <>
        {[420, 600, 760].map((d, i) => (
          <div key={d} style={{ position: "absolute", left: 540 - d / 2, top: CENTER_Y - d / 2, width: d, height: d, borderRadius: "50%", border: `1.5px solid ${alpha(i === 1 ? PALETTE.gold : PALETTE.bronze, 0.38 - i * 0.07)}`, transform: `rotate(${(i % 2 ? -1 : 1) * t * 10}deg)`, borderTopColor: alpha(PALETTE.gold, 0.7) }} />
        ))}
        {scene.emblem && has(scene.emblem) ? (
          <Img src={staticFile(scene.emblem)} style={{ position: "absolute", left: 540 - 95, top: CENTER_Y - 95, width: 190, height: 190, borderRadius: "50%", objectFit: "cover", boxShadow: `0 0 60px ${alpha(PALETTE.gold, 0.35)}` }} />
        ) : null}
        {scene.masks.map((m, i) => {
          const a = (t * 16 + (i * 360) / n - 90) * (Math.PI / 180);
          const s = 170;
          return (
            <div key={m.id} style={{ position: "absolute", left: 540 + Math.cos(a) * R - s / 2, top: CENTER_Y + Math.sin(a) * R - (s * 1.12) / 2, opacity: enter(i) }}>
              <MaskImg src={m.src} size={s} aura={aura(i)} />
            </div>
          );
        })}
      </>
    );
  } else {
    const xs = scene.masks.map((_, i) => 540 + (i - (n - 1) / 2) * 320);
    body = scene.masks.map((m, i) => {
      const focus = scene.mode === "highlight" && scene.focus === m.id;
      const dim = scene.mode === "highlight" && !focus ? 0.35 : 1;
      const float = Math.sin(t * 1.1 + i * 1.7) * 4;
      return (
        <div key={m.id} style={{ position: "absolute", left: xs[i] - MASK / 2, top: CENTER_Y - (MASK * 1.12) / 2 + float + (1 - enter(i)) * 40, opacity: enter(i) }}>
          {focus
            ? [300, 380, 460].map((d, k) => (
                <div key={d} style={{ position: "absolute", left: MASK / 2 - d / 2, top: (MASK * 1.12) / 2 - d / 2, width: d, height: d, borderRadius: "50%", border: `1.5px solid ${alpha(PALETTE.gold, 0.55 - k * 0.14)}`, transform: `scale(${1 + 0.04 * Math.sin(t * 1.6 - k)})` }} />
              ))
            : null}
          <MaskImg src={m.src} size={MASK} aura={focus ? alpha(PALETTE.gold, 0.5) : aura(i)} dim={dim} />
        </div>
      );
    });
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill>{body}</AbsoluteFill>
      {scene.mode === "orbit" ? null : <SceneTextBlock sceneStart={scene.start} title={scene.title} top={380} />}
      <SceneTextBlock sceneStart={scene.start} title={scene.mode === "orbit" ? scene.title : undefined} subtitle={scene.subtitle} captions={scene.captions} pills={scene.pills} top={scene.mode === "orbit" ? 1060 : 900} />
    </AbsoluteFill>
  );
};
