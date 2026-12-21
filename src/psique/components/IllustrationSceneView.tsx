import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETTE, alpha } from "../theme";
import type { IllustrationScene } from "../types";
import { Illustration, SceneTextBlock } from "./primitives";
import { Observer } from "./Observer";

/** Anéis concêntricos girando lentamente (Metacognição). */
const Rings: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      {[520, 640, 760].map((d, i) => (
        <div
          key={d}
          style={{
            position: "absolute",
            width: d,
            height: d,
            borderRadius: "50%",
            border: `1.5px solid ${alpha(i === 1 ? PALETTE.gold : PALETTE.bronze, 0.4 - i * 0.08)}`,
            borderTopColor: alpha(PALETTE.gold, 0.75 - i * 0.15),
            transform: `rotate(${(i % 2 ? -1 : 1) * t * (8 + i * 4)}deg) scale(${1 + 0.015 * Math.sin(t * 0.8 + i)})`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

/** Luz sobre o espelho: neutra → azul-petróleo → âmbar atravessando o reflexo. */
const LightWash: React.FC<{ tone: NonNullable<IllustrationScene["lightTone"]>; progress: number }> = ({ tone, progress }) => {
  if (tone === "neutral") return null;
  if (tone === "gold") {
    const x = interpolate(progress, [0, 1], [-30, 130]);
    return (
      <AbsoluteFill
        style={{
          background: `linear-gradient(115deg, transparent ${x - 25}%, ${alpha(PALETTE.gold, 0.28)} ${x}%, transparent ${x + 25}%)`,
          mixBlendMode: "screen",
        }}
      />
    );
  }
  return <AbsoluteFill style={{ background: `radial-gradient(circle 560px at 50% 50%, ${alpha(PALETTE[tone], 0.55)}, transparent 75%)`, mixBlendMode: "soft-light" }} />;
};

/** Cena padrão de ilustração: push-in contínuo, parallax opcional, textos e pílulas cronometrados. */
export const IllustrationSceneView: React.FC<{ scene: IllustrationScene; durationInFrames: number }> = ({ scene, durationInFrames }) => {
  const frame = useCurrentFrame();
  const progress = frame / durationInFrames;
  const h = scene.frameHeight ?? 780;
  const textTop = 300 + h + 40;
  return (
    <AbsoluteFill>
      {scene.lightTone === "teal" ? <AbsoluteFill style={{ background: `radial-gradient(circle 900px at 50% 35%, ${alpha(PALETTE.teal, 0.45)}, transparent 75%)` }} /> : null}
      <AbsoluteFill style={{ top: 300, height: h, alignItems: "center", justifyContent: "center" }}>
        {scene.rings ? <Rings /> : null}
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          {scene.layers.map((layer, i) => (
            <div key={i} style={{ position: "absolute" }}>
              <Illustration layer={layer} height={h} progress={progress} blur={scene.blur} />
            </div>
          ))}
        </AbsoluteFill>
        {scene.lightTone ? <LightWash tone={scene.lightTone} progress={progress} /> : null}
      </AbsoluteFill>
      {scene.observer ? (
        <div style={{ position: "absolute", top: 1240, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: interpolate(frame, [12, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          <Observer size={130} glow={0.5} />
        </div>
      ) : null}
      <SceneTextBlock
        sceneStart={scene.start}
        title={scene.title}
        subtitle={scene.subtitle}
        captions={scene.captions}
        pills={scene.pills}
        top={scene.blur ? 820 : Math.min(textTop, 1180)}
      />
    </AbsoluteFill>
  );
};
