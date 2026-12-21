import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_OUT, FONTS, PALETTE, SOFT_SPRING, alpha } from "../theme";
import type { MaskTheaterScene } from "../types";
import { localFrame, toSec } from "../time";
import { useAssets } from "../assets";
import { EditorialPill } from "./EditorialPill";
import { Illustration, PlaceholderArt, TimedText } from "./primitives";

const MORPH_SECONDS = 0.8;
const MASK_H = 270;
const ROW_Y = 620; // centro da fileira antes do morph
const ROW_Y_AFTER = 470; // terço superior depois do morph
const XS = [-320, 0, 320];

/**
 * Teatro das 3 máscaras SEM crossfade e sem ghosting: as máscaras são camadas persistentes.
 * No morph, a fileira encolhe (1.00→0.62) e sobe para o terço superior enquanto a plateia sobe por baixo.
 * Spotlights (JSON) ampliam (1.08) e iluminam cada máscara com um feixe dourado vertical.
 */
export const MaskTheaterMorph: React.FC<{ scene: MaskTheaterScene; durationInFrames: number }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { has } = useAssets();
  const morphF = localFrame(scene.morphAt, scene.start);
  const m = interpolate(frame, [morphF, morphF + MORPH_SECONDS * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const rowScale = interpolate(m, [0, 1], [1, 0.62]);
  const rowY = interpolate(m, [0, 1], [ROW_Y, ROW_Y_AFTER]);

  const enterFrames = scene.masks.map((mk) => localFrame(mk.enterAt, scene.start));
  const latestEntered = enterFrames.reduce((acc, f, i) => (frame >= f ? i : acc), -1);

  const spotFor = (id: string) => {
    const s = scene.spotlights.find((sp) => sp.target === id);
    if (!s) return { p: 0, from: Infinity };
    const from = localFrame(s.at, scene.start);
    const next = scene.spotlights.map((sp) => localFrame(sp.at, scene.start)).filter((f) => f > from).sort((a, b) => a - b)[0];
    const on = spring({ frame: frame - from, fps, config: SOFT_SPRING });
    const off = next === undefined ? interpolate(frame, [from + fps * 2.2, from + fps * 3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : interpolate(frame, [next, next + 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return { p: on * off, from };
  };

  const audienceY = interpolate(m, [0, 1], [520, 0]);
  const preCaptions = (scene.captions ?? []).filter((c) => toSec(c.at) < toSec(scene.morphAt));
  const postCaptions = (scene.captions ?? []).filter((c) => toSec(c.at) >= toSec(scene.morphAt));

  return (
    <AbsoluteFill>
      {/* Cabeçalho da cena */}
      {scene.heading ? (
        <AbsoluteFill style={{ top: 300, height: 80, alignItems: "center", opacity: interpolate(m, [0, 0.6], [1, 0], { extrapolateRight: "clamp" }) }}>
          <div style={{ fontFamily: FONTS.serif, fontStyle: "italic", fontSize: 44, color: alpha(PALETTE.cream, 0.85) }}>{scene.heading}</div>
        </AbsoluteFill>
      ) : null}

      {/* Plateia subindo por baixo (mente observadora) */}
      {scene.audience ? (
        <AbsoluteFill style={{ top: 820, height: 480, alignItems: "center", justifyContent: "center", opacity: m, transform: `translateY(${audienceY}px)` }}>
          <Illustration layer={scene.audience} height={440} progress={m} />
        </AbsoluteFill>
      ) : null}

      {/* Fileira persistente das máscaras */}
      <div style={{ position: "absolute", left: 540, top: rowY, transform: `scale(${rowScale})` }}>
        {scene.masks.map((mk, i) => {
          const enter = spring({ frame: frame - enterFrames[i], fps, config: { damping: 20, stiffness: 70 } });
          if (enter <= 0.001) return null;
          const spot = spotFor(mk.id);
          const active = i === latestEntered && m < 0.5;
          const s = 1 + 0.08 * spot.p;
          const labelO = interpolate(m, [0, 0.5], [1, 0], { extrapolateRight: "clamp" });
          return (
            <div key={mk.id} style={{ position: "absolute", left: XS[i] ?? 0, top: 0, transform: "translate(-50%, -50%)" }}>
              {/* Feixe dourado vertical do spotlight */}
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  bottom: MASK_H * 0.2,
                  width: 260,
                  height: 1200,
                  transform: "translateX(-50%)",
                  background: `linear-gradient(180deg, transparent 0%, ${alpha(PALETTE.gold, 0.05)} 30%, ${alpha(PALETTE.gold, 0.32)} 100%)`,
                  clipPath: "polygon(38% 0%, 62% 0%, 100% 100%, 0% 100%)",
                  filter: "blur(10px)",
                  opacity: spot.p,
                }}
              />
              <div
                style={{
                  position: "relative",
                  opacity: enter,
                  transform: `translateY(${interpolate(enter, [0, 1], [40, 0])}px) scale(${s})`,
                  filter: `brightness(${1 + 0.25 * spot.p + (active ? 0.1 : 0)}) drop-shadow(0 0 ${20 + 40 * spot.p}px ${alpha(PALETTE.gold, 0.25 + 0.45 * spot.p)})`,
                }}
              >
                {has(mk.src) ? (
                  <Img src={staticFile(mk.src)} style={{ height: MASK_H, WebkitMaskImage: "radial-gradient(ellipse 60% 60% at 50% 48%, #000 60%, transparent 100%)", maskImage: "radial-gradient(ellipse 60% 60% at 50% 48%, #000 60%, transparent 100%)" }} />
                ) : (
                  <PlaceholderArt height={MASK_H} label={mk.label} />
                )}
              </div>
              <div
                style={{
                  position: "absolute",
                  top: MASK_H + 10,
                  left: "50%",
                  transform: "translateX(-50%)",
                  fontFamily: FONTS.sans,
                  fontSize: 32,
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  color: active ? PALETTE.gold : alpha(PALETTE.bronze, 0.95),
                  opacity: enter * labelO,
                }}
              >
                {mk.label}
              </div>
              {mk.role && spot.from !== Infinity ? (
                <div style={{ position: "absolute", top: MASK_H + 20, left: "50%", transform: `translateX(-50%) scale(${1 / rowScale})`, transformOrigin: "top center" }}>
                  <EditorialPill label={mk.role} tone={mk.roleTone ?? "teal"} from={spot.from} size={30} glow={spot.p} />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Legendas: antes do morph sob as máscaras; depois, sob a plateia (empilhadas). */}
      <AbsoluteFill style={{ top: 1080, height: 120, alignItems: "center", left: 90, right: 130, width: "auto" }}>
        <div style={{ display: "grid", width: "100%" }}>
          {preCaptions.map((c, i) => (
            <div key={i} style={{ gridArea: "1 / 1", display: "flex", justifyContent: "center" }}>
              <TimedText cue={c} sceneStart={scene.start} nextAt={c.until ?? preCaptions[i + 1]?.at ?? scene.morphAt} variant="caption" />
            </div>
          ))}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 1290, height: 160, alignItems: "center", gap: 14, left: 90, right: 130, width: "auto" }}>
        {postCaptions.map((c, i) => (
          <TimedText key={i} cue={c} sceneStart={scene.start} variant={i === 0 ? "caption" : "subtitle"} />
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
