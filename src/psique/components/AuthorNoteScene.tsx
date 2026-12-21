import { AUTHOR_NOTE_SHIFT } from "../layout";
import React from "react";
import { AbsoluteFill, Img, Loop, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE_OUT, FONTS, PALETTE, TYPE, alpha } from "../theme";
import type { AuthorNoteScene as AuthorNoteCue } from "../types";
import { localFrame } from "../time";
import { clipPath, useAssets } from "../assets";
import { RichText } from "./primitives";

const LINE_STAGGER = 0.55; // segundos entre linhas

const SCROLL_LINE_H = 1.42;

/**
 * Modo rolagem: os versos se acumulam linha a linha; o bloco sobe para manter a linha ativa
 * perto do centro, com fade no topo. A estrofe ativa fica em destaque; as anteriores esmaecem.
 */
const ScrollVerses: React.FC<{ scene: AuthorNoteCue; verseSize: number }> = ({ scene, verseSize }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const size = Math.round(verseSize * 0.95);
  const rowsOf = (text: string, emphasis: boolean) => (text.length > (emphasis ? 26 : 32) ? 2 : 1);
  const lineH = size * SCROLL_LINE_H;
  type L = { text: string; from: number; stanza: number; emphasis: boolean; keywords?: string[]; rows: number };
  const lines: L[] = [];
  scene.stanzas.forEach((st, si) => {
    const f = localFrame(st.at, scene.start);
    st.lines.forEach((text, li) => lines.push({ text, from: f + Math.round(li * LINE_STAGGER * fps), stanza: si, emphasis: !!st.emphasis, keywords: st.keywords, rows: rowsOf(text, !!st.emphasis) }));
  });
  const sig = scene.signature;
  const sigFrom = sig ? localFrame(sig.at, scene.start) : Infinity;
  // Posição: cada linha revelada empurra o bloco para cima (suavizado).
  const offset = lines.reduce((acc, l, i) => acc + (i === 0 ? 0 : (lines[i - 1].rows + l.rows) / 2 * interpolate(frame, [l.from - 4, l.from + fps * 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT })), 0);
  const sigShift = sig ? interpolate(frame, [sigFrom - 4, sigFrom + fps * 0.9], [0, 2.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT }) : 0;
  const activeStanza = lines.reduce((acc, l) => (frame >= l.from ? l.stanza : acc), 0);
  const fadeMask = "linear-gradient(180deg, transparent 0%, #000 22%, #000 82%, transparent 100%)";
  return (
    <AbsoluteFill style={{ top: 600 + AUTHOR_NOTE_SHIFT, height: 760, overflow: "hidden", WebkitMaskImage: fadeMask, maskImage: fadeMask }}>
      <div style={{ position: "absolute", left: 80, right: 120, top: 760 * 0.5 - lineH / 2, transform: `translateY(${-(offset + sigShift) * lineH}px)` }}>
        {lines.map((l, i) => {
          const r = interpolate(frame, [l.from, l.from + fps * 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
          const active = l.stanza === activeStanza && !(frame >= sigFrom);
          const glow = l.keywords?.length ? interpolate(frame, [l.from + fps * 0.5, l.from + fps * 1.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
          return (
            <div key={i} style={{ height: lineH * l.rows, display: "flex", alignItems: "center", justifyContent: "center", opacity: r * (active ? 1 : 0.5), filter: `blur(${(1 - r) * 6}px)` }}>
              <div style={{ fontFamily: FONTS.serif, fontStyle: "italic", fontWeight: l.emphasis ? 600 : 500, fontSize: l.emphasis ? size * 1.1 : size, textAlign: "center", lineHeight: 1.15, color: l.emphasis || active ? PALETTE.gold : PALETTE.cream, textShadow: l.emphasis ? `0 0 26px ${alpha(PALETTE.gold, 0.35)}` : undefined }}>
                <RichText text={l.text} goldWords={l.keywords} glow={glow} />
              </div>
            </div>
          );
        })}
        {sig ? (
          <div style={{ marginTop: lineH * 0.6, textAlign: "center", opacity: interpolate(frame, [sigFrom, sigFrom + fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            {sig.lines.map((s, i) => (
              <div key={i} style={{ fontFamily: FONTS.serif, fontStyle: "italic", fontWeight: i === 0 ? 500 : 700, fontSize: i === 0 ? size * 0.85 : size * 1.05, color: PALETTE.gold, lineHeight: 1.3 }}>
                {s}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/** Nota da Autora: fundo cinematográfico em loop (exposição reduzida + vinheta) e versos com mask reveal. */
export const AuthorNoteScene: React.FC<{ scene: AuthorNoteCue; durationInFrames: number }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { has } = useAssets();
  const bg = scene.backgroundClip;
  const verseSize = Math.round(TYPE.verse.size * 1.35 * 0.62); // +35% sobre o tamanho original dos versos (~46px)

  return (
    <AbsoluteFill>
      {bg && has(clipPath(bg.id)) ? (
        <AbsoluteFill style={{ filter: "brightness(0.5) saturate(0.9)" }}>
          <Loop durationInFrames={Math.round(bg.seconds * fps)}>
            <OffthreadVideo src={staticFile(clipPath(bg.id))} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Loop>
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 70% at 50% 45%, transparent 30%, ${alpha(PALETTE.bgDeep, 0.92)} 100%)` }} />

      {/* Selo + rótulo */}
      <AbsoluteFill style={{ top: 360 + AUTHOR_NOTE_SHIFT, height: 220, alignItems: "center", gap: 18 }}>
        {scene.emblem && has(scene.emblem) ? (
          <Img src={staticFile(scene.emblem)} style={{ height: 110, borderRadius: "50%", WebkitMaskImage: "radial-gradient(circle, #000 60%, transparent 72%)", maskImage: "radial-gradient(circle, #000 60%, transparent 72%)" }} />
        ) : null}
        <div style={{ fontFamily: FONTS.sans, fontSize: 30, fontWeight: 700, letterSpacing: 9, color: PALETTE.gold }}>{scene.label ?? "NOTA DA AUTORA"}</div>
      </AbsoluteFill>

      {scene.mode === "scroll" ? <ScrollVerses scene={scene} verseSize={verseSize} /> : null}
      {/* Estrofes: cada uma entra linha a linha e sai quando a próxima chega */}
      {scene.mode === "scroll" ? null : scene.stanzas.map((st, si) => {
        const from = localFrame(st.at, scene.start);
        const next = scene.stanzas[si + 1] ? localFrame(scene.stanzas[si + 1].at, scene.start) : Infinity;
        if (frame < from - 1 || frame > next + 12) return null;
        const out = next === Infinity ? 1 : interpolate(frame, [next - 2, next + 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const size = st.emphasis ? verseSize * 1.18 : verseSize;
        return (
          <AbsoluteFill key={si} style={{ top: 700 + AUTHOR_NOTE_SHIFT, height: 640, alignItems: "center", justifyContent: "center", left: 90, right: 130, width: "auto", opacity: out }}>
            {st.lines.map((line, li) => {
              const lf = from + Math.round(li * LINE_STAGGER * fps);
              const r = interpolate(frame, [lf, lf + fps * 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
              const glow = st.keywords?.length ? interpolate(frame, [lf + fps * 0.6, lf + fps * 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
              return (
                <div key={li} style={{ overflow: "hidden", paddingBottom: 6 }}>
                  <div
                    style={{
                      fontFamily: FONTS.serif,
                      fontStyle: "italic",
                      fontWeight: st.emphasis ? 600 : 500,
                      fontSize: size,
                      lineHeight: 1.3,
                      textAlign: "center",
                      color: st.emphasis ? PALETTE.gold : PALETTE.cream,
                      transform: `translateY(${(1 - r) * 100}%)`,
                      clipPath: `inset(${(1 - r) * 100}% 0 0 0)`,
                    }}
                  >
                    <RichText text={line} goldWords={st.keywords} glow={glow} />
                  </div>
                </div>
              );
            })}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
