// Identidade visual TRAVADA da série Psiquê Musical.
// Não altere estes tokens: toda melhoria técnica deve reforçar exatamente esta paleta.
import { Easing } from "remotion";

export const PALETTE = Object.freeze({
  /** Marrom-espresso quente (fundo principal). */
  bgPrimary: "#221E19",
  /** Espresso profundo (vinhetas e contraste). */
  bgDeep: "#181511",
  /** Âmbar/dourado principal (luz, destaques, linhas e bordas). */
  gold: "#E8A838",
  /** Azul-petróleo profundo (onda do rodapé, contraluz, Lente do Espelho). */
  teal: "#165260",
  /** Bronze queimado (camadas intermediárias e estados inativos). */
  bronze: "#8E6B32",
  /** Creme quente (tipografia principal). NUNCA usar #FFFFFF puro. */
  cream: "#F4EFE6",
} as const);

export type PaletteTone = "gold" | "teal" | "bronze";

/** Cor + opacidade (0–1) em rgba, a partir de um token hex da paleta. */
export const alpha = (hex: string, a: number): string => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

export const FONTS = Object.freeze({
  /** Serif editorial para títulos poéticos. */
  serif: '"Cormorant Garamond", "Baskerville", "Didot", "Georgia", serif',
  /** Sans geométrica limpa para tags e subtítulos. */
  sans: '"Avenir Next", "Futura", "Montserrat", "Helvetica Neue", Arial, sans-serif',
});

export const TYPE = Object.freeze({
  header: { size: 30, weight: 600 },
  headerSub: { size: 24, weight: 500 },
  title: { size: 76, weight: 600 },
  caption: { size: 50, weight: 500 },
  subtitle: { size: 38, weight: 400 },
  pill: { size: 34, weight: 600 },
  verse: { size: 62, weight: 500 },
});

export const VIDEO = Object.freeze({ width: 1080, height: 1920, fps: 30 });

/** Zonas seguras do Instagram Reels (1080x1920). */
export const SAFE_ZONE = Object.freeze({
  /** Cabeçalho "Música por Dentro" fica abaixo desta linha. */
  headerTop: 150,
  sideMargin: 70,
  /** Faixa vertical do conteúdo textual principal. */
  contentTop: Math.round(1920 * 0.15),
  contentBottom: Math.round(1920 * 0.72),
  /** Margem direita na metade inferior (botões do Reels). */
  lowerRightMargin: 110,
  footerHeight: 230,
});

/** cubic-bezier(0.22, 1, 0.36, 1) — curva oficial de entrada/saída. */
export const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_CSS = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Spring suave padrão para entradas de texto e pílulas. */
export const SOFT_SPRING = { damping: 22, stiffness: 90, mass: 0.9 } as const;
