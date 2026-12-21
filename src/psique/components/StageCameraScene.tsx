import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_OUT, PALETTE, SOFT_SPRING, alpha } from "../theme";
import type { StageCameraScene as StageCue } from "../types";
import { localFrame } from "../time";
import { useAssets } from "../assets";
import { Observer } from "./Observer";
import { PlaceholderArt, SceneTextBlock } from "./primitives";

const MOVE_SECONDS = 1.8;
const VIEW_W = 1000;
const VIEW_H = 820;

/**
 * Palco único com câmera contínua: em vez de cortar entre recortes, a câmera aproxima
 * e desliza de uma máscara para outra. Luz volumétrica e "respiração" evitam tela congelada.
 */
export const StageCameraScene: React.FC<{ scene: StageCue; durationInFrames: number }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { has } = useAssets();
  const t = frame / fps;

  // Câmera: segue cada key com transição suave de MOVE_SECONDS a partir do tempo da key.
  let cam = { x: scene.keys[0].x, y: scene.keys[0].y, zoom: scene.keys[0].zoom };
  for (let i = 1; i < scene.keys.length; i++) {
    const k = scene.keys[i];
    const f = localFrame(k.at, scene.start);
    const p = interpolate(frame, [f, f + MOVE_SECONDS * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
    cam = { x: cam.x + (k.x - cam.x) * p, y: cam.y + (k.y - cam.y) * p, zoom: cam.zoom + (k.zoom - cam.zoom) * p };
  }
  const breathe = Math.sin(t * 0.9) * 4;
  const drift = 1 + 0.012 * Math.sin(t * 0.35);
  const imgW = VIEW_W;
  const imgH = VIEW_W * (2160 / 2118);
  const z = cam.zoom * drift;
  const tx = VIEW_W / 2 - cam.x * imgW * z;
  const ty = VIEW_H / 2 - cam.y * imgH * z + breathe;

  const obs = scene.observer;
  const obsFrom = obs ? localFrame(obs.at, scene.start) : Infinity;
  const obsUntil = obs?.until !== undefined ? localFrame(obs.until, scene.start) : Infinity;
  const obsIn = spring({ frame: frame - obsFrom, fps, config: SOFT_SPRING });
  const obsOut = interpolate(frame, [obsUntil - 10, obsUntil], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const obsP = frame >= obsFrom ? obsIn * obsOut : 0;

  const mask = "radial-gradient(ellipse 80% 78% at 50% 50%, #000 62%, transparent 100%)";
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 300, left: (1080 - VIEW_W) / 2, width: VIEW_W, height: VIEW_H, overflow: "hidden", WebkitMaskImage: mask, maskImage: mask }}>
        {has(scene.stage.src) ? (
          <Img src={staticFile(scene.stage.src)} style={{ position: "absolute", left: 0, top: 0, width: imgW, height: imgH, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${z})` }} />
        ) : (
          <PlaceholderArt height={VIEW_H} label={scene.stage.src.split("/").pop() ?? ""} />
        )}
        {/* Luz volumétrica: feixe dourado lento atravessando o foco da câmera */}
        <AbsoluteFill
          style={{
            background: `linear-gradient(${100 + 8 * Math.sin(t * 0.4)}deg, transparent 30%, ${alpha(PALETTE.gold, 0.12)} 48%, transparent 66%)`,
            mixBlendMode: "screen",
          }}
        />
      </div>
      {obsP > 0.01 ? (
        <div style={{ position: "absolute", top: 1010, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: obsP, transform: `translateY(${(1 - obsP) * 40}px)` }}>
          <Observer size={150} glow={obsP} />
        </div>
      ) : null}
      <SceneTextBlock sceneStart={scene.start} title={scene.title} subtitle={scene.subtitle} captions={scene.captions} pills={scene.pills} top={1170} />
    </AbsoluteFill>
  );
};
