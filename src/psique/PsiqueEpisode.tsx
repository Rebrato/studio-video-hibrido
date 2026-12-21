// Orquestrador: lê a timeline do episódio (JSON) e monta a sequência completa de cenas.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AssetsContext, useAssets } from "./assets";
import { AmbientBackground, FilmGrain } from "./components/AmbientBackground";
import { AuthorNoteScene } from "./components/AuthorNoteScene";
import { ClipSceneView } from "./components/ClipSceneView";
import { FocalRackTransition } from "./components/FocalRackTransition";
import { IllustrationSceneView } from "./components/IllustrationSceneView";
import { LogoOutro } from "./components/LogoOutro";
import { MaskTheaterMorph } from "./components/MaskTheaterMorph";
import { ReactiveWaveFooter } from "./components/ReactiveWaveFooter";
import { StageBeamsScene } from "./components/StageBeamsScene";
import { VinylDiscScene } from "./components/VinylDiscScene";
import { PrismScene } from "./components/PrismScene";
import { StageCameraScene } from "./components/StageCameraScene";
import { MaskRowScene } from "./components/MaskRowScene";
import { RichText } from "./components/primitives";
import { FONTS, PALETTE, SAFE_ZONE, TYPE, alpha } from "./theme";
import { toFrame, toSec } from "./time";
import { sceneShift } from "./layout";
import type { EpisodeBundle, EpisodeConfig, SceneCue } from "./types";

const SceneBody: React.FC<{ scene: SceneCue; durationInFrames: number }> = ({ scene, durationInFrames }) => {
  switch (scene.kind) {
    case "illustration":
      return <IllustrationSceneView scene={scene} durationInFrames={durationInFrames} />;
    case "clip":
      return <ClipSceneView scene={scene} durationInFrames={durationInFrames} />;
    case "vinyl":
      return <VinylDiscScene scene={scene} durationInFrames={durationInFrames} />;
    case "maskTheater":
      return <MaskTheaterMorph scene={scene} durationInFrames={durationInFrames} />;
    case "stageBeams":
      return <StageBeamsScene scene={scene} durationInFrames={durationInFrames} />;
    case "authorNote":
      return <AuthorNoteScene scene={scene} durationInFrames={durationInFrames} />;
    case "logoOutro":
      return <LogoOutro scene={scene} durationInFrames={durationInFrames} />;
    case "prism":
      return <PrismScene scene={scene} durationInFrames={durationInFrames} />;
    case "stageCamera":
      return <StageCameraScene scene={scene} durationInFrames={durationInFrames} />;
    case "maskRow":
      return <MaskRowScene scene={scene} durationInFrames={durationInFrames} />;
  }
};

/** Cabeçalho "Música por Dentro" abaixo da zona da UI do Instagram. */
const Header: React.FC<{ header: EpisodeConfig["header"] }> = ({ header }) => {
  const { has } = useAssets();
  return (
    <div style={{ position: "absolute", top: SAFE_ZONE.headerTop, left: SAFE_ZONE.sideMargin, display: "flex", alignItems: "center", gap: 18 }}>
      {header.emblem && has(header.emblem) ? (
        <Img src={staticFile(header.emblem)} style={{ width: 64, height: 64, objectFit: "cover", borderRadius: "50%", boxShadow: `0 0 0 1.5px ${alpha(PALETTE.gold, 0.6)}` }} />
      ) : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <div style={{ fontFamily: FONTS.sans, fontSize: TYPE.header.size, fontWeight: TYPE.header.weight, color: PALETTE.cream }}>{header.title}</div>
        <div style={{ fontFamily: FONTS.sans, fontSize: TYPE.headerSub.size, fontWeight: TYPE.headerSub.weight, color: alpha(PALETTE.cream, 0.75) }}>
          <RichText text={header.subtitle} />
        </div>
      </div>
    </div>
  );
};

/** Intensidade da onda do rodapé no frame atual (acentua nas cenas marcadas com footerIntensity). */
const useFooterIntensity = (scenes: SceneCue[]) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cur = scenes.find((s) => t >= toSec(s.start) && t < toSec(s.end));
  return cur?.footerIntensity ?? 1;
};

const EpisodeLayers: React.FC<{ config: EpisodeConfig }> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = Math.round(config.durationInSeconds * fps);
  const intensity = useFooterIntensity(config.scenes);
  const audioSrc = config.audio.mode === "master" ? config.audio.masterFile : config.audio.scratchFile;
  const { has } = useAssets();
  const endFade = interpolate(frame, [total - fps * 1.6, total - 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.bgDeep }}>
      <AmbientBackground />
      {config.scenes.map((scene, i) => {
        const from = toFrame(scene.start);
        const dur = toFrame(scene.end) - from;
        const next = config.scenes[i + 1];
        // Regra anti-tela-congelada: cada cena já aplica micro push-in contínuo (1.00→1.06).
        return (
          <Sequence key={scene.id} from={from} durationInFrames={dur} name={scene.id}>
            <FocalRackTransition durationInFrames={dur} enter={i > 0 && (scene.transitionIn ?? "focalRack") === "focalRack"} exit={!!next && (next.transitionIn ?? "focalRack") === "focalRack"}>
              <AbsoluteFill style={{ transform: `translateY(${sceneShift(scene)}px)` }}>
                <SceneBody scene={scene} durationInFrames={dur} />
              </AbsoluteFill>
            </FocalRackTransition>
          </Sequence>
        );
      })}
      <Header header={config.header} />
      <ReactiveWaveFooter intensity={intensity} />
      <FilmGrain />
      <AbsoluteFill style={{ background: "#000", opacity: endFade }} />
      {has(audioSrc) ? <Audio src={staticFile(audioSrc)} volume={config.audio.volume ?? 1} /> : null}
    </AbsoluteFill>
  );
};

export type PsiqueEpisodeProps = {
  bundle: EpisodeBundle;
  /** Recorte (Reels): início e fim em segundos do episódio. */
  rangeFrom?: number;
  rangeTo?: number;
};

/** Episódio completo ou recorte de Reel (desloca a timeline e aplica fade curto nas pontas). */
export const PsiqueEpisode: React.FC<PsiqueEpisodeProps> = ({ bundle, rangeFrom = 0, rangeTo }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const assets = React.useMemo(() => new Set(bundle.available), [bundle.available]);
  const isSlice = rangeFrom > 0 || (rangeTo !== undefined && rangeTo < bundle.config.durationInSeconds);
  const sliceFade = isSlice
    ? Math.min(
        interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" }),
        interpolate(frame, [durationInFrames - fps * 0.6, durationInFrames - 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      )
    : 1;
  return (
    <AssetsContext.Provider value={assets}>
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        <AbsoluteFill style={{ opacity: sliceFade }}>
          <Sequence from={-Math.round(rangeFrom * fps)} layout="none">
            <EpisodeLayers config={bundle.config} />
          </Sequence>
        </AbsoluteFill>
      </AbsoluteFill>
    </AssetsContext.Provider>
  );
};
