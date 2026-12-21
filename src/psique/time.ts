import type { TimeValue } from "./types";
import { VIDEO } from "./theme";

/** "mm:ss", "mm:ss.d", "hh:mm:ss" ou número de segundos → segundos. */
export const toSec = (t: TimeValue): number => {
  if (typeof t === "number") return t;
  const parts = t.trim().split(":").map(Number);
  if (parts.some((p) => Number.isNaN(p))) throw new Error(`Tempo inválido na timeline: "${t}"`);
  return parts.reduce((acc, p) => acc * 60 + p, 0);
};

export const toFrame = (t: TimeValue, fps = VIDEO.fps): number => Math.round(toSec(t) * fps);

/** Frame local (relativo ao início da cena) de um tempo absoluto do episódio. */
export const localFrame = (t: TimeValue, sceneStart: TimeValue, fps = VIDEO.fps): number =>
  toFrame(t, fps) - toFrame(sceneStart, fps);
