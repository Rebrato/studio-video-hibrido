import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_OUT, FONTS, PALETTE, alpha } from "../theme";
import type { VinylScene } from "../types";
import { localFrame } from "../time";
import { Illustration, SceneTextBlock } from "./primitives";

const DEG_PER_SECOND = 12;
const DISC = 640;

/** Disco vetorial: sulcos, selo dourado e reflexo especular diagonal fixo. */
const VinylDisc: React.FC<{ rotation: number; label: string; size?: number }> = ({ rotation, label, size = DISC }) => (
  <div style={{ position: "relative", width: size, height: size }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: "50%",
        transform: `rotate(${rotation}deg)`,
        background: `repeating-radial-gradient(circle at 50% 50%, #14110e 0px, #14110e 2px, #1d1915 3px, #14110e 4px), radial-gradient(circle, #1d1915, #0f0d0b)`,
        boxShadow: `0 30px 80px ${alpha(PALETTE.bgDeep, 0.9)}, 0 0 0 2px ${alpha(PALETTE.bronze, 0.35)}`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: size * 0.34,
          height: size * 0.34,
          marginLeft: -size * 0.17,
          marginTop: -size * 0.17,
          borderRadius: "50%",
          background: `radial-gradient(circle at 40% 35%, ${PALETTE.gold}, #d39430 70%, ${PALETTE.bronze})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: PALETTE.bgDeep,
          fontFamily: FONTS.sans,
          fontWeight: 800,
          fontSize: size * 0.05,
          letterSpacing: 3,
        }}
      >
        <div style={{ textAlign: "center", lineHeight: 1.1 }}>
          {label.split(" ").map((w, i) => (
            <div key={i} style={{ fontSize: i === 0 ? size * 0.04 : size * 0.075 }}>
              {w}
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", width: size * 0.025, height: size * 0.025, borderRadius: "50%", background: PALETTE.bgDeep, top: "50%", left: "50%", transform: "translate(-50%,-50%) translateY(22px)" }} />
      </div>
    </div>
    {/* Reflexo especular fixo: não gira com o disco, atravessa os sulcos. */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: "50%",
        background: `conic-gradient(from 300deg, transparent 0deg, ${alpha(PALETTE.cream, 0.16)} 14deg, transparent 32deg, transparent 180deg, ${alpha(PALETTE.cream, 0.08)} 196deg, transparent 214deg)`,
        mixBlendMode: "screen",
      }}
    />
  </div>
);

/** Caixa de presente vetorial (azul-petróleo com fita dourada); a tampa gira e sai pela direita. */
const GiftBox: React.FC<{ appear: number; lidOff: number; out: number }> = ({ appear, lidOff, out }) => {
  const W = 660;
  const H = 400;
  const ribbon = `linear-gradient(90deg, transparent 45%, ${PALETTE.gold} 45%, ${PALETTE.gold} 55%, transparent 55%)`;
  return (
    <div style={{ position: "absolute", top: 330, left: 490 - W / 2, width: W, opacity: appear * (1 - out), transform: `translateY(${(1 - appear) * 120 + out * 260}px)` }}>
      <div style={{ position: "absolute", left: -24, top: -96, width: W + 48, height: 106, borderRadius: 12, background: `${ribbon}, linear-gradient(180deg, #1E6074, ${PALETTE.teal})`, boxShadow: `0 10px 30px ${alpha(PALETTE.bgDeep, 0.6)}`, transformOrigin: "100% 100%", transform: `translate(${lidOff * 640}px, ${-lidOff * 200}px) rotate(${lidOff * 35}deg)`, opacity: 1 - lidOff * 0.6 }}>
        <div style={{ position: "absolute", left: W / 2 - 104, top: -78, width: 112, height: 84, borderRadius: "50%", border: `20px solid ${PALETTE.gold}`, transform: "rotate(-25deg)" }} />
        <div style={{ position: "absolute", left: W / 2 - 8, top: -78, width: 112, height: 84, borderRadius: "50%", border: `20px solid ${PALETTE.gold}`, transform: "rotate(25deg)" }} />
      </div>
      <div style={{ width: W, height: H, borderRadius: "0 0 14px 14px", background: `${ribbon}, linear-gradient(180deg, ${PALETTE.teal}, #0F3A44)`, boxShadow: `0 30px 70px ${alpha(PALETTE.bgDeep, 0.85)}, inset 0 0 0 2px ${alpha(PALETTE.gold, 0.35)}` }} />
    </div>
  );
};

/** Três notas musicais douradas subindo em ciclo suave. */
const FloatingNotes: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const cycle = ((t + i * 1.3) % 4) / 4;
        return (
          <div key={i} style={{ position: "absolute", left: 230 + i * 150, top: 120 - cycle * 120, fontSize: 64 + i * 8, color: PALETTE.gold, opacity: Math.sin(cycle * Math.PI) * 0.9, textShadow: `0 0 20px ${alpha(PALETTE.gold, 0.5)}`, fontFamily: "serif" }}>
            {i === 1 ? "\u266B" : "\u266A"}
          </div>
        );
      })}
    </>
  );
};

/** Abertura/cenas de vinil: rotação contínua 12°/s, push-in 1.00→1.05 e luz ambiente por cues. */
export const VinylDiscScene: React.FC<{ scene: VinylScene; durationInFrames: number }> = ({ scene, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = frame / durationInFrames;
  const rotation = (frame / fps) * DEG_PER_SECOND;
  const pushIn = interpolate(progress, [0, 1], [1, 1.05], { easing: EASE_OUT });

  // Luz ambiente: cada cue acende sua cor em 1.2 s, apagando a anterior.
  const cues = scene.lightCues ?? [];
  const lights = cues.map((c, i) => {
    const from = localFrame(c.at, scene.start);
    const next = cues[i + 1] ? localFrame(cues[i + 1].at, scene.start) : Infinity;
    const on = interpolate(frame, [from, from + fps * 1.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const off = next === Infinity ? 1 : interpolate(frame, [next, next + fps * 1.2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return { tone: c.tone, o: on * off };
  });

  const gift = scene.intro === "giftBox";
  const S = (sec: number) => sec * fps;
  // Caixa de presente: surge (0–1s), tampa sai (1.4–2.2s), o LP com a capa sobe de dentro da caixa crescendo (2.2–4s),
  // caixa desce (4–5s), capa desliza p/ esquerda e disco p/ direita (4.8–6.2s), capa some e o disco assume o centro (6.2–7.4s).
  const boxIn = gift ? interpolate(frame, [0, S(1)], [0, 1], { extrapolateRight: "clamp", easing: EASE_OUT }) : 0;
  const lidOff = gift ? interpolate(frame, [S(1.4), S(2.2)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT }) : 1;
  const rise = gift ? interpolate(frame, [S(2.2), S(4)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT }) : 1;
  const boxOut = gift ? interpolate(frame, [S(4), S(5)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const split = gift ? interpolate(frame, [S(4.8), S(6.2)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT }) : 1;
  const settle = gift ? interpolate(frame, [S(6.2), S(7.4)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT }) : 1;
  const slide = interpolate(frame, [0, fps * 1.4], [0, 1], { extrapolateRight: "clamp", easing: EASE_OUT });
  const hasCover = !!scene.cover;
  // Enquanto sobe, o LP fica atrás da frente da caixa (desenhada por cima).
  // Sobe até sair inteiro da caixa (-200) e depois desce para a posição final durante a separação.
  const riseY = gift ? 230 * (1 - rise) - 200 * rise * (1 - split) : 0;
  const riseScale = gift ? 0.3 + 0.7 * rise : 1;
  const coverX = gift ? -230 * split - 120 * settle : -110;
  const coverOpacity = gift ? 1 - settle : 1;
  const discX = hasCover ? (gift ? 230 * split * (1 - settle) : 40 + 150 * slide) : 0;
  const discScale = gift ? riseScale * (1 + (DISC / 520 - 1) * settle) : 1;
  const discY = riseY;

  return (
    <AbsoluteFill>
      {lights.map((l, i) => (
        <AbsoluteFill key={i} style={{ opacity: l.o * 0.55, background: `radial-gradient(circle 700px at 50% 36%, ${alpha(PALETTE[l.tone], l.tone === "gold" ? 0.32 : 0.55)}, transparent 72%)` }} />
      ))}
      <AbsoluteFill style={{ top: 300, height: 780, alignItems: "center", justifyContent: "center", transform: `scale(${pushIn})` }}>
        <div style={{ position: "relative", width: 980, height: 760, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {(!gift || rise > 0) ? (
            <div style={{ position: "absolute", transform: `translate(${discX}px, ${discY}px) scale(${discScale})` }}>
              <VinylDisc rotation={rotation} label={scene.discLabel ?? "LADO D"} size={hasCover ? 520 : DISC} />
            </div>
          ) : null}
          {hasCover ? (
            <div style={{ position: "absolute", transform: gift ? `translate(${coverX}px, ${riseY}px) scale(${riseScale})` : `translateX(${coverX}px)`, opacity: gift ? (rise > 0 ? coverOpacity : 0) : 1, boxShadow: `0 30px 70px ${alpha(PALETTE.bgDeep, 0.8)}` }}>
              <Illustration layer={scene.cover!} height={560} progress={progress} feather={false} />
            </div>
          ) : null}
          {gift && boxOut < 1 ? <GiftBox appear={boxIn} lidOff={lidOff} out={boxOut} /> : null}
          {scene.notes ? <FloatingNotes /> : null}
        </div>
      </AbsoluteFill>
      <SceneTextBlock sceneStart={scene.start} title={scene.title} subtitle={scene.subtitle} captions={scene.captions} pills={scene.pills} top={1120} />
    </AbsoluteFill>
  );
};
