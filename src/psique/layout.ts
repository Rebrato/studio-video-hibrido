// Centralização vertical: cada cena é deslocada para que imagem + textos fiquem
// no meio da faixa entre o cabeçalho (detalhes da música) e o rodapé animado.
import { SAFE_ZONE, TYPE } from "./theme";
import type { SceneCue, TextCue } from "./types";

/** Fim visual do cabeçalho (emblema + duas linhas). */
const HEADER_BOTTOM = SAFE_ZONE.headerTop + 80;
/** Início visual do rodapé (faixa verde com linhas douradas). */
const FOOTER_TOP = 1920 - SAFE_ZONE.footerHeight + 30;
/** +40: compensa o peso visual do cabeçalho (o olho percebe o bloco mais alto do que o centro geométrico). */
export const CONTENT_CENTER = (HEADER_BOTTOM + FOOTER_TOP) / 2 + 40;

const TEXT_WIDTH = 1080 - (SAFE_ZONE.sideMargin + 20) - (SAFE_ZONE.lowerRightMargin + 20);
const GAP = 22;

const plain = (s: string) => s.replace(/[*_]/g, "");
const lines = (text: string, size: number, charW: number) =>
  plain(text)
    .split("\n")
    .reduce((n, part) => n + Math.max(1, Math.ceil((part.length * size * charW) / TEXT_WIDTH)), 0);

const titleH = (c?: TextCue) => (c ? lines(c.text, TYPE.title.size, 0.46) * TYPE.title.size * 1.2 : 0);
const subtitleH = (c?: TextCue) => (c ? lines(c.text, TYPE.subtitle.size, 0.52) * TYPE.subtitle.size * 1.3 : 0);
const captionH = (cs: TextCue[] = []) => cs.reduce((m, c) => Math.max(m, lines(c.text, TYPE.caption.size, 0.5) * TYPE.caption.size * 1.28), 0);

/** Altura estimada do bloco de texto (título, subtítulo, legendas e pílulas). */
const textHeight = (s: SceneCue, withTitle = true) => {
  const parts = [withTitle ? titleH(s.title) : 0, subtitleH(s.subtitle), captionH(s.captions)].filter((h) => h > 0);
  // Pílulas com "until" se revezam: conta só as que ficam ao mesmo tempo.
  const all0 = s.pills ?? [];
  const pills = all0.filter((p) => p.until === undefined).length + (all0.some((p) => p.until !== undefined) ? 1 : 0);
  const pillsH = pills ? 10 + pills * (TYPE.pill.size * 1.92) + (pills - 1) * 18 : 0;
  const all = pillsH ? [...parts, pillsH] : parts;
  return all.reduce((a, b) => a + b, 0) + Math.max(0, all.length - 1) * GAP;
};

/** Topo e base do conteúdo visível de cada tipo de cena, no layout original. */
const bounds = (s: SceneCue): [number, number] => {
  switch (s.kind) {
    case "illustration": {
      if (s.blur) return [820, 820 + textHeight(s)];
      const h = s.frameHeight ?? 780;
      const textTop = Math.min(300 + h + 40, 1180);
      const bottom = textTop + textHeight(s);
      return [300, s.observer ? Math.max(bottom, 1370) : bottom];
    }
    case "clip":
      return [300, 1140 + textHeight(s)];
    case "vinyl":
      return [340, 1120 + textHeight(s)];
    case "prism":
      return [300, 1180 + textHeight(s, false)];
    case "stageCamera":
      return [300, 1170 + textHeight(s)];
    case "maskRow":
      return s.mode === "orbit" ? [300, 1060 + textHeight(s)] : [380, 900 + textHeight(s, false)];
    case "authorNote":
      // O fundo em vídeo ocupa a tela toda: o deslocamento é aplicado por dentro da cena.
      return [CONTENT_CENTER, CONTENT_CENTER];
    case "logoOutro":
      return [330, 1200];
    default:
      return [CONTENT_CENTER, CONTENT_CENTER];
  }
};

/** Deslocamento vertical (px) que centraliza a cena na faixa útil. */
export const sceneShift = (s: SceneCue) => {
  const [top, bottom] = bounds(s);
  const ideal = CONTENT_CENTER - (top + bottom) / 2;
  // Nunca encosta no rodapé nem sobe sobre o cabeçalho.
  const maxDown = FOOTER_TOP - 20 - bottom;
  const maxUp = HEADER_BOTTOM + 30 - top;
  return Math.round(Math.max(maxUp, Math.min(ideal, maxDown)));
};

/** Deslocamento interno da Nota da Autora (selo 360 → versos até 1360). */
export const AUTHOR_NOTE_SHIFT = Math.round(CONTENT_CENTER - (360 + 1360) / 2);
