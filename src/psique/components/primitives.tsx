// Peças pequenas compartilhadas pelas cenas Psiquê: ilustração, textos e pílulas cronometradas.
import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_OUT, FONTS, PALETTE, SAFE_ZONE, SOFT_SPRING, TYPE, alpha } from "../theme";
import type { IllustrationLayer, PillCue, TextCue, TimeValue } from "../types";
import { localFrame } from "../time";
import { EditorialPill } from "./EditorialPill";
import { useAssets } from "../assets";

/** Texto com *trechos* em dourado itálico (ex.: "a letra de *Evidências*"). */
export const RichText: React.FC<{ text: string; goldWords?: string[]; glow?: number }> = ({ text, goldWords, glow = 0 }) => {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("*") && part.endsWith("*")) {
          return (
            <span key={i} style={{ color: PALETTE.gold, fontStyle: "italic" }}>
              {part.slice(1, -1)}
            </span>
          );
        }
        if (!goldWords?.length) return <React.Fragment key={i}>{part}</React.Fragment>;
        const re = new RegExp(`(${goldWords.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
        return (
          <React.Fragment key={i}>
            {part.split(re).map((seg, j) =>
              goldWords.some((w) => w.toLowerCase() === seg.toLowerCase()) ? (
                <span
                  key={j}
                  style={{
                    color: PALETTE.gold,
                    textShadow: `0 0 ${18 + 22 * glow}px ${alpha(PALETTE.gold, 0.35 + 0.4 * glow)}`,
                  }}
                >
                  {seg}
                </span>
              ) : (
                <React.Fragment key={j}>{seg}</React.Fragment>
              ),
            )}
          </React.Fragment>
        );
      })}
    </>
  );
};

/** Entrada (spring) e saída (fade) de um elemento cronometrado, em frames locais da cena. */
export const useCueVisibility = (from: number, until: number | undefined) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - from, fps, config: SOFT_SPRING });
  const exit = until === undefined ? 1 : interpolate(frame, [until - 10, until], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { progress: enter * exit, enter, visible: frame >= from && (until === undefined || frame < until) };
};

/** Ilustração com bordas esfumadas (funde no fundo espresso) + micro push-in anti-tela-congelada. */
export const Illustration: React.FC<{
  layer: IllustrationLayer;
  height: number;
  /** 0→1 ao longo da cena. */
  progress: number;
  blur?: number;
  feather?: boolean;
}> = ({ layer, height, progress, blur = 0, feather = true }) => {
  const { has } = useAssets();
  const pushIn = interpolate(progress, [0, 1], [1, 1.06], { easing: EASE_OUT });
  const parallaxY = (layer.parallax ?? 0) * (0.5 - progress);
  const mask = layer.feather === "soft" ? "radial-gradient(ellipse 62% 75% at 50% 50%, #000 70%, transparent 100%)" : "radial-gradient(ellipse 72% 70% at 50% 50%, #000 58%, transparent 100%)";
  const style: React.CSSProperties = {
    height,
    maxWidth: 960,
    objectFit: "contain",
    transform: `translate(${layer.offsetX ?? 0}px, ${(layer.offsetY ?? 0) + parallaxY}px) scale(${(layer.scale ?? 1) * pushIn})`,
    filter: blur ? `blur(${blur}px)` : undefined,
    WebkitMaskImage: feather ? mask : undefined,
    maskImage: feather ? mask : undefined,
  };
  if (!has(layer.src)) return <PlaceholderArt height={height} style={style} label={layer.src.split("/").pop() ?? ""} />;
  return <Img src={staticFile(layer.src)} style={style} />;
};

/** Desenho neutro na paleta quando a ilustração ainda não foi colocada em public/. */
export const PlaceholderArt: React.FC<{ height: number; style?: React.CSSProperties; label: string }> = ({ height, style, label }) => (
  <div
    style={{
      ...style,
      width: height * 0.62,
      height,
      borderRadius: 36,
      background: `radial-gradient(circle at 50% 35%, ${alpha(PALETTE.gold, 0.35)}, ${alpha(PALETTE.teal, 0.5)} 55%, ${PALETTE.bgDeep} 100%)`,
      border: `1.5px solid ${alpha(PALETTE.bronze, 0.6)}`,
      display: "flex",
      alignItems: "flex-end",
      justifyContent: "center",
      paddingBottom: 30,
      color: alpha(PALETTE.cream, 0.6),
      fontFamily: FONTS.sans,
      fontSize: 22,
    }}
  >
    {label}
  </div>
);

const textStyleFor = (cue: TextCue, base: React.CSSProperties): React.CSSProperties => ({
  ...base,
  color: cue.style === "gold" ? PALETTE.gold : PALETTE.cream,
  fontStyle: cue.style === "italic" ? "italic" : "normal",
  fontFamily: cue.style === "italic" ? FONTS.serif : base.fontFamily,
});

/** Uma frase cronometrada; some quando a próxima entra (ou em `until`). */
export const TimedText: React.FC<{
  cue: TextCue;
  sceneStart: TimeValue;
  nextAt?: TimeValue;
  variant: "title" | "subtitle" | "caption";
  goldWords?: string[];
}> = ({ cue, sceneStart, nextAt, variant, goldWords }) => {
  const from = localFrame(cue.at, sceneStart);
  const untilT = cue.until ?? nextAt;
  const until = untilT === undefined ? undefined : localFrame(untilT, sceneStart);
  const { progress, visible } = useCueVisibility(from, until);
  if (!visible && progress < 0.01) return null;
  const base: React.CSSProperties =
    variant === "title"
      ? { fontFamily: FONTS.serif, fontSize: TYPE.title.size, fontWeight: TYPE.title.weight, color: PALETTE.gold, letterSpacing: 0.5 }
      : variant === "subtitle"
        ? { fontFamily: FONTS.sans, fontSize: TYPE.subtitle.size, fontWeight: TYPE.subtitle.weight, opacity: 0.85 }
        : { fontFamily: FONTS.sans, fontSize: TYPE.caption.size, fontWeight: TYPE.caption.weight, lineHeight: 1.28 };
  const style = variant === "title" ? { ...base, ...(cue.style === "italic" ? { fontStyle: "italic" } : {}) } : textStyleFor(cue, base);
  return (
    <div
      style={{
        ...style,
        textAlign: "center",
        opacity: progress * (variant === "subtitle" ? 0.88 : 1),
        transform: `translateY(${interpolate(progress, [0, 1], [26, 0])}px)`,
        filter: `blur(${interpolate(progress, [0, 1], [8, 0])}px)`,
        textShadow: `0 4px 30px ${alpha(PALETTE.bgDeep, 0.9)}`,
      }}
    >
      <RichText text={cue.text} goldWords={goldWords} />
    </div>
  );
};

/** Bloco de textos da cena (título, subtítulo, legendas e pílulas), dentro da zona segura. */
export const SceneTextBlock: React.FC<{
  sceneStart: TimeValue;
  title?: TextCue;
  subtitle?: TextCue;
  captions?: TextCue[];
  pills?: PillCue[];
  top: number;
}> = ({ sceneStart, title, subtitle, captions = [], pills = [], top }) => (
  <AbsoluteFill
    style={{
      top,
      bottom: 1920 - SAFE_ZONE.contentBottom,
      left: SAFE_ZONE.sideMargin + 20,
      right: SAFE_ZONE.lowerRightMargin + 20,
      width: "auto",
      height: "auto",
      alignItems: "center",
      justifyContent: "flex-start",
      gap: 22,
    }}
  >
    {title ? <TimedText cue={title} sceneStart={sceneStart} variant="title" /> : null}
    {subtitle ? <TimedText cue={subtitle} sceneStart={sceneStart} variant="subtitle" /> : null}
    <div style={{ position: "relative", width: "100%", display: "grid" }}>
      {captions.map((c, i) => (
        <div key={i} style={{ gridArea: "1 / 1", display: "flex", justifyContent: "center" }}>
          <TimedText cue={c} sceneStart={sceneStart} nextAt={captions[i + 1]?.at} variant="caption" />
        </div>
      ))}
    </div>
    {pills.length ? (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, marginTop: 10 }}>
        {pills.map((p, i) => (
          <EditorialPill key={i} label={p.label} tone={p.tone} from={localFrame(p.at, sceneStart)} until={p.until === undefined ? undefined : localFrame(p.until, sceneStart)} />
        ))}
      </div>
    ) : null}
  </AbsoluteFill>
);
