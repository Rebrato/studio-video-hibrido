import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_OUT, FONTS, PALETTE, SOFT_SPRING, alpha } from "../theme";
import type { LogoOutroScene } from "../types";
import { localFrame } from "../time";
import { useAssets } from "../assets";

/** Emblema Psiquê Musical sobre glow radial + créditos, terminando em fade-to-black. */
export const LogoOutro: React.FC<{ scene: LogoOutroScene; durationInFrames: number }> = ({ scene, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { has } = useAssets();
  const enter = spring({ frame, fps, config: SOFT_SPRING });
  const creditsF = scene.creditsAt === undefined ? Infinity : localFrame(scene.creditsAt, scene.start);
  const toCredits = creditsF === Infinity ? 0 : interpolate(frame, [creditsF - 8, creditsF + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const creditsIn = spring({ frame: frame - creditsF, fps, config: SOFT_SPRING });
  const black = interpolate(frame, [durationInFrames - fps * 1.6, durationInFrames - 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const breathe = 1 + 0.02 * Math.sin((frame / fps) * 1.2);
  const logoMask = "radial-gradient(circle, #000 52%, transparent 70%)";

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - toCredits }}>
        <AbsoluteFill style={{ background: `radial-gradient(circle 520px at 50% 34%, ${alpha(PALETTE.gold, 0.16)}, transparent 70%), radial-gradient(circle 700px at 50% 40%, ${alpha(PALETTE.teal, 0.35)}, transparent 75%)`, transform: `scale(${breathe})` }} />
        <AbsoluteFill style={{ top: 330, alignItems: "center", gap: 30 }}>
          {has(scene.logo) ? (
            <Img src={staticFile(scene.logo)} style={{ height: 470, opacity: enter, transform: `scale(${interpolate(enter, [0, 1], [0.94, 1])})`, WebkitMaskImage: logoMask, maskImage: logoMask, mixBlendMode: "lighten" }} />
          ) : null}
          <div style={{ fontFamily: FONTS.sans, fontSize: 46, fontWeight: 700, letterSpacing: 12, color: PALETTE.gold, opacity: enter }}>{scene.name}</div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, fontFamily: FONTS.sans, fontSize: 32, color: PALETTE.cream, opacity: enter * 0.92 }}>
            {(scene.contacts ?? []).map((c) => (
              <div key={c}>{c}</div>
            ))}
          </div>
          <div style={{ marginTop: 26, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: FONTS.serif, fontStyle: "italic", fontSize: 30, color: alpha(PALETTE.cream, 0.75), opacity: enter }}>
            {(scene.tagline ?? []).map((t) => (
              <div key={t}>{t}</div>
            ))}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>

      {scene.credits?.length ? (
        <AbsoluteFill style={{ top: 520, alignItems: "center", gap: 46, opacity: toCredits * creditsIn }}>
          <div style={{ fontFamily: FONTS.sans, fontSize: 36, fontWeight: 700, letterSpacing: 12, color: PALETTE.gold }}>{scene.creditsTitle ?? "PRODUÇÃO"}</div>
          {scene.credits.map((c) => (
            <div key={c.name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <div style={{ fontFamily: FONTS.sans, fontSize: 28, color: alpha(PALETTE.cream, 0.7) }}>{c.role}</div>
              <div style={{ fontFamily: FONTS.sans, fontSize: 42, fontWeight: 600, color: PALETTE.cream }}>{c.name}</div>
            </div>
          ))}
          <div style={{ marginTop: 30, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, fontFamily: FONTS.sans, fontSize: 22, color: alpha(PALETTE.cream, 0.55) }}>
            {(scene.legal ?? []).map((l) => (
              <div key={l}>{l}</div>
            ))}
          </div>
        </AbsoluteFill>
      ) : null}

      <AbsoluteFill style={{ background: "#000", opacity: black }} />
    </AbsoluteFill>
  );
};
