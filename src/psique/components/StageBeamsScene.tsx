import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_OUT, FONTS, PALETTE, SOFT_SPRING, alpha } from "../theme";
import type { StageBeamsScene as StageBeamsCue } from "../types";
import { localFrame } from "../time";
import { Illustration, SceneTextBlock } from "./primitives";

const BEAM_COLORS = [PALETTE.teal, PALETTE.cream, PALETTE.gold];

/** Necessidades legítimas: palco desfocado ao fundo + 3 feixes volumétricos sincronizados às palavras. */
export const StageBeamsScene: React.FC<{ scene: StageBeamsCue; durationInFrames: number }> = ({ scene, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = frame / durationInFrames;
  return (
    <AbsoluteFill>
      {scene.stage ? (
        <AbsoluteFill style={{ top: 260, height: 1100, alignItems: "center", justifyContent: "center", opacity: 0.35, filter: "brightness(0.55)" }}>
          <Illustration layer={scene.stage} height={1000} progress={progress} blur={16} />
        </AbsoluteFill>
      ) : null}
      <SceneTextBlock sceneStart={scene.start} title={scene.title} top={330} />
      {scene.beams.map((b, i) => {
        const from = localFrame(b.at, scene.start);
        const on = spring({ frame: frame - from, fps, config: SOFT_SPRING });
        if (on <= 0.001) return null;
        const color = BEAM_COLORS[i % BEAM_COLORS.length];
        const x = 270 + i * 270;
        const flicker = 0.92 + 0.08 * Math.sin((frame / fps) * 3 + i * 1.7);
        const line = interpolate(frame, [from + 4, from + 4 + fps * 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
        const wordY = 760 + i * 150;
        return (
          <React.Fragment key={b.target}>
            {/* Feixe volumétrico vertical */}
            <div
              style={{
                position: "absolute",
                left: x - 150,
                top: 0,
                width: 300,
                height: 1700,
                background: `linear-gradient(180deg, ${alpha(color, 0.0)} 0%, ${alpha(color, 0.2 * flicker)} 45%, ${alpha(color, 0.32 * flicker)} 100%)`,
                clipPath: "polygon(42% 0%, 58% 0%, 100% 100%, 0% 100%)",
                filter: "blur(14px)",
                opacity: on,
                mixBlendMode: "screen",
              }}
            />
            {/* Palavra + linha dourada desenhando-se da esquerda para a direita */}
            <div style={{ position: "absolute", left: 0, right: 0, top: wordY, display: "flex", flexDirection: "column", alignItems: "center", opacity: on, transform: `translateY(${interpolate(on, [0, 1], [20, 0])}px)` }}>
              <div style={{ fontFamily: FONTS.sans, fontSize: 52, fontWeight: 500, letterSpacing: 10, textTransform: "lowercase", color: PALETTE.cream, textShadow: `0 0 30px ${alpha(color, 0.6)}` }}>
                {b.label ?? b.target}
              </div>
              <div style={{ marginTop: 14, width: 360, height: 2 }}>
                <div style={{ width: `${line * 100}%`, height: 2, background: PALETTE.gold, boxShadow: `0 0 12px ${alpha(PALETTE.gold, 0.7)}` }} />
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
