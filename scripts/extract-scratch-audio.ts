// Extrai a narração provisória (scratch track) do vídeo privado do episódio.
// Uso: npx tsx scripts/extract-scratch-audio.ts [episodio]   (padrão: evidencias)
// Sem o MP4, gera um WAV silencioso com a duração do episódio (para testes).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import ffmpegPath from "ffmpeg-static";
import type { EpisodeConfig } from "../src/psique/types";

if (!ffmpegPath) throw new Error("ffmpeg-static não encontrou um binário para este sistema.");

const episodeId = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "evidencias";
const timelineFile = path.join("prompts/privados", `${episodeId}.timeline.json`);
if (!existsSync(timelineFile)) {
  console.error(`❌ Timeline não encontrada: ${timelineFile}`);
  process.exit(1);
}
const ep: EpisodeConfig = JSON.parse(readFileSync(timelineFile, "utf8"));

const privDir = path.resolve("public/assets/privados");
const source = path.join(privDir, `psiquemusical_${episodeId}_PRIVADO.mp4`);
const dest = path.resolve("public", ep.audio.scratchFile);
mkdirSync(path.dirname(dest), { recursive: true });

if (existsSync(source)) {
  console.log(`🎧 Extraindo a faixa de áudio de ${path.relative(process.cwd(), source)}...`);
  execFileSync(ffmpegPath, ["-y", "-loglevel", "error", "-i", source, "-vn", "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", dest], { stdio: "inherit" });
} else {
  console.log(`⚠️  ${path.relative(process.cwd(), source)} não existe: gerando WAV silencioso de ${ep.durationInSeconds}s para teste.`);
  execFileSync(
    ffmpegPath,
    ["-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", String(ep.durationInSeconds), "-c:a", "pcm_s16le", dest],
    { stdio: "inherit" },
  );
}
console.log(`✅ Scratch track pronta: public/${ep.audio.scratchFile}`);
