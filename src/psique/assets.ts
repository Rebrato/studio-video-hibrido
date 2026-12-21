import { createContext, useContext } from "react";

/** Lista de arquivos de public/ que existem (gerada por scripts/sync-psique.ts). */
export const AssetsContext = createContext<Set<string>>(new Set());

export const useAssets = () => {
  const set = useContext(AssetsContext);
  return { has: (src: string | undefined) => !!src && set.has(src) };
};

export const clipPath = (id: string) => `assets/privados/clips/${id}.mp4`;
