// Gera src/psique/episodes.generated.ts a partir das timelines em prompts/privados/ (e prompts/).
// Também registra quais arquivos de public/ existem, para as cenas usarem placeholders quando faltar algo.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { EpisodeConfig } from "../src/psique/types";

const DIRS = ["prompts", "prompts/privados"];
const OUT = "src/psique/episodes.generated.ts";
const ID = /^[a-zA-Z0-9-]+$/;

const listPublic = (dir: string, base = "public"): string[] =>
  existsSync(dir)
    ? readdirSync(dir).flatMap((f) => {
        const full = path.join(dir, f);
        return statSync(full).isDirectory() ? listPublic(full, base) : [path.relative(base, full).split(path.sep).join("/")];
      })
    : [];

const files = DIRS.flatMap((d) => (existsSync(d) ? readdirSync(d).filter((f) => f.endsWith(".timeline.json")).sort().map((f) => path.join(d, f)) : []));
const available = listPublic("public/assets/privados");

const valid = files.filter((f) => {
  const ep: EpisodeConfig = JSON.parse(readFileSync(f, "utf8"));
  const ids = [ep.fullCompositionId, ...ep.reels.map((r) => r.id)];
  const bad = ids.filter((id) => !ID.test(id));
  if (bad.length) {
    console.warn(`⚠️  Ignorando ${f}: ids de composição inválidos (${bad.join(", ")}). Use letras, números e hífen.`);
    return false;
  }
  return true;
});

const lines = [
  "// Arquivo gerado automaticamente por scripts/sync-psique.ts. Não editar.",
  'import type { EpisodeBundle, EpisodeConfig } from "./types";',
  ...valid.map((f, i) => `import e${i} from "../../${f.split(path.sep).join("/")}";`),
  "",
  `const available: string[] = ${JSON.stringify(available)};`,
  "",
  `export const episodes: EpisodeBundle[] = [${valid.map((_, i) => `{ config: e${i} as EpisodeConfig, available }`).join(", ")}];`,
  "",
];
writeFileSync(OUT, lines.join("\n"));
console.log(`🎙️  Psiquê: ${valid.length} episódio(s), ${available.length} arquivo(s) privados encontrados.`);
