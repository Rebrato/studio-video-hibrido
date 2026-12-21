import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_OUT, PALETTE, alpha } from "../theme";
import type { ClipScene } from "../types";
import { clipPath, useAssets } from "../assets";
import { Illustration, SceneTextBlock } from "./primitives";

const CLIP_HEIGHT = 900;

/** Clipe de IA dentro de um quadro com bordas esfumadas e micro push-in. */
const ClipPlate: React.FC<{ id: string; seconds: number; frames: number; focusY?: number }> = ({ id, seconds, frames, focusY = 50 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pushIn = interpolate(frame, [0, frames], [1, 1.06], { easing: EASE_OUT });
  const fadeIn = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  // Clipes de 5/10 s esticados com câmera lenta suave quando o trecho é maior.
  const playbackRate = Math.max(0.5, Math.min(1, seconds / (frames / fps)));
  const mask = "radial-gradient(ellipse 70% 66% at 50% 50%, #000 55%, transparent 100%)";
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: fadeIn }}>
      <div style={{ width: 1080, height: CLIP_HEIGHT, overflow: "hidden", WebkitMaskImage: mask, maskImage: mask }}>
        <OffthreadVideo src={staticFile(clipPath(id))} muted playbackRate={playbackRate} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `50% ${focusY}%`, transformOrigin: `50% ${focusY}%`, transform: `scale(${pushIn})` }} />
      </div>
    </AbsoluteFill>
  );
};

/** Cena de clipes de IA em sequência (microplanos). Usa a ilustração de fallback enquanto o clipe não existe. */
export const ClipSceneView: React.FC<{ scene: ClipScene; durationInFrames: number }> = ({ scene, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { has } = useAssets();
  let cursor = 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ top: 260, height: CLIP_HEIGHT }}>
        {scene.clips.map((c, i) => {
          const from = cursor;
          const len = i === scene.clips.length - 1 ? durationInFrames - from : Math.round(c.seconds * fps);
          cursor += len;
          return (
            <Sequence key={c.id} from={from} durationInFrames={len} layout="none">
              {has(clipPath(c.id)) ? (
                <ClipPlate id={c.id} seconds={c.seconds} frames={len} focusY={c.focusY} />
              ) : scene.fallback ? (
                <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
                  <Illustration layer={scene.fallback} height={760} progress={frame / durationInFrames} />
                </AbsoluteFill>
              ) : null}
            </Sequence>
          );
        })}
        <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 70%, ${alpha(PALETTE.bgPrimary, 0.85)} 100%)` }} />
      </AbsoluteFill>
      <SceneTextBlock sceneStart={scene.start} title={scene.title} subtitle={scene.subtitle} captions={scene.captions} pills={scene.pills} top={1140} />
    </AbsoluteFill>
  );
};
