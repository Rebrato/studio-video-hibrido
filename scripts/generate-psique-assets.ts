// Clipes estratégicos do episódio Psiquê (prompts/privados/<episodio>-ai-scenes.json).
//
//   npx tsx scripts/generate-psique-assets.ts --mock               → placeholders grátis (FFmpeg local)
//   npx tsx scripts/generate-psique-assets.ts --ai [sceneId]       → Fal.ai (gasta créditos; exige FAL_KEY no .env)
//   opções: --episodio=evidencias   --teste (usa o modelo de imagem barato)
//
// Image-to-Video: se existir public/assets/privados/keyframes/<sceneId>.png (ou .jpg/.webp),
// a SUA ilustração é animada; senão, uma imagem é criada a partir do cinematicSpec.
import "dotenv/config";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import ffmpegPath from "ffmpeg-static";

type AiScene = {
  id: string;
  durationInSeconds: number;
  loop?: boolean;
  cinematicSpec: { subject: string; cameraMovement: string; lens: string; lighting: string; colorGrade: string };
};
type AiScenesFile = {
  aspectRatio: string;
  imageModel: string;
  testImageModel?: string;
  videoModel: string;
  styleLock: { palette: string; style: string; negativePrompt: string };
  scenes: AiScene[];
};

const args = process.argv.slice(2);
const mode = args.includes("--ai") ? "ai" : args.includes("--mock") ? "mock" : null;
const episode = args.find((a) => a.startsWith("--episodio="))?.split("=")[1] ?? "evidencias";
const only = args.find((a) => !a.startsWith("--"));
if (!mode) {
  console.error("Use --mock (grátis) ou --ai [sceneId] (Fal.ai).");
  process.exit(1);
}

const specFile = path.join("prompts/privados", `${episode}-ai-scenes.json`);
if (!existsSync(specFile)) {
  console.error(`❌ Não encontrei ${specFile}.`);
  process.exit(1);
}
const spec: AiScenesFile = JSON.parse(readFileSync(specFile, "utf8"));
const scenes = only ? spec.scenes.filter((s) => s.id === only) : spec.scenes;
if (!scenes.length) {
  console.error(`❌ Cena "${only}" não existe em ${specFile}. Opções: ${spec.scenes.map((s) => s.id).join(", ")}`);
  process.exit(1);
}

const clipsDir = path.resolve("public/assets/privados/clips");
const keyframesDir = path.resolve("public/assets/privados/keyframes");
mkdirSync(clipsDir, { recursive: true });
mkdirSync(keyframesDir, { recursive: true });

// ---------------------------------------------------------------- MOCK (grátis)
// Paleta travada: espresso #221E19 (34,30,25), âmbar #E8A838 (232,168,56), petróleo #165260 (22,82,96).
function mock(scene: AiScene, index: number) {
  if (!ffmpegPath) throw new Error("ffmpeg-static não encontrou um binário para este sistema.");
  const p = index * 1.7;
  // Duas luzes (âmbar e petróleo) passeando devagar; calculado em baixa resolução e ampliado (rápido).
  const g = `exp(-(pow(X-W*(0.5+0.28*sin(T*0.5+${p})),2)+pow(Y-H*(0.38+0.18*cos(T*0.4+${p})),2))/(W*W*0.09))`;
  const t = `exp(-(pow(X-W*(0.5+0.3*cos(T*0.35+${p + 1})),2)+pow(Y-H*(0.66+0.16*sin(T*0.45+${p})),2))/(W*W*0.12))`;
  const geq = `geq=r='34+198*0.6*${g}-12*0.8*${t}':g='30+138*0.6*${g}+52*0.8*${t}':b='25+31*0.6*${g}+71*0.8*${t}'`;
  const out = path.join(clipsDir, `${scene.id}.mp4`);
  execFileSync(
    ffmpegPath,
    [
      "-y", "-loglevel", "error",
      "-f", "lavfi", "-i", `color=c=black:s=270x480:r=30:d=${scene.durationInSeconds}`,
      "-vf", `${geq},scale=1080:1920:flags=bicubic,noise=alls=3:allf=t,vignette=PI/5,format=yuv420p`,
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "24", "-movflags", "+faststart",
      out,
    ],
    { stdio: "inherit" },
  );
  console.log(`   ✔ mock ${scene.id} (${scene.durationInSeconds}s) → public/assets/privados/clips/${scene.id}.mp4`);
}

// ---------------------------------------------------------------- AI (Fal.ai)
async function ai(scene: AiScene) {
  const { fal } = await import("@fal-ai/client");
  const key = process.env.FAL_KEY?.trim();
  if (!key || key === "COLE_SUA_CHAVE_AQUI") {
    console.error("❌ FAL_KEY não configurada no .env.");
    process.exit(1);
  }
  fal.config({ credentials: key });
  const c = scene.cinematicSpec;
  const imagePrompt = [c.subject, c.lens, c.lighting, c.colorGrade, spec.styleLock.palette, spec.styleLock.style, "vertical 9:16 composition"].join(", ");
  const videoPrompt = [c.subject, c.cameraMovement, c.lighting, spec.styleLock.palette].join(", ");
  const progress = (label: string) => (u: { status: string }) => {
    if (u.status !== "COMPLETED") process.stdout.write(`   ${label}: ${u.status}        \r`);
  };

  // 1) Keyframe: sua ilustração (Image-to-Video) ou imagem nova travada na paleta.
  const local = [".png", ".jpg", ".jpeg", ".webp"].map((e) => path.join(keyframesDir, scene.id + e)).find(existsSync);
  let imageUrl: string;
  if (local) {
    const ext = path.extname(local).toLowerCase();
    const type = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
    console.log(`📤 Usando sua ilustração ${path.relative(process.cwd(), local)}...`);
    imageUrl = await fal.storage.upload(new Blob([readFileSync(local)], { type }));
  } else {
    const model = args.includes("--teste") ? spec.testImageModel ?? spec.imageModel : spec.imageModel;
    console.log(`🖼️  Gerando keyframe com ${model}...`);
    const r = await fal.subscribe(model, { input: { prompt: imagePrompt, image_size: "portrait_16_9", num_images: 1 }, onQueueUpdate: progress("imagem") });
    const url = (r.data as { images?: { url: string }[] }).images?.[0]?.url;
    if (!url) throw new Error("O modelo de imagem não retornou nenhuma URL.");
    imageUrl = url;
    const res = await fetch(url);
    mkdirSync(path.join(keyframesDir, "gerados"), { recursive: true });
    writeFileSync(path.join(keyframesDir, "gerados", `${scene.id}.jpg`), Buffer.from(await res.arrayBuffer()));
  }

  // 2) Animação.
  console.log(`\n🎥 Animando ${scene.id} com ${spec.videoModel} (alguns minutos)...`);
  const v = await fal.subscribe(spec.videoModel, {
    input: {
      prompt: videoPrompt,
      image_url: imageUrl,
      duration: scene.durationInSeconds <= 5 ? "5" : "10",
      aspect_ratio: spec.aspectRatio,
      negative_prompt: spec.styleLock.negativePrompt,
    },
    onQueueUpdate: progress("vídeo"),
  });
  const videoUrl = (v.data as { video?: { url: string } }).video?.url;
  if (!videoUrl) throw new Error("O modelo de vídeo não retornou nenhuma URL.");
  const res = await fetch(videoUrl);
  writeFileSync(path.join(clipsDir, `${scene.id}.mp4`), Buffer.from(await res.arrayBuffer()));
  console.log(`\n   ✔ ${scene.id} → public/assets/privados/clips/${scene.id}.mp4`);
}

async function main() {
  console.log(`🎬 Episódio ${episode}: ${scenes.length} clipe(s) em modo ${mode === "mock" ? "MOCK (grátis)" : "IA (Fal.ai)"}`);
  for (const [i, s] of scenes.entries()) {
    if (mode === "mock") mock(s, i);
    else await ai(s);
  }
  execFileSync("npx", ["tsx", "scripts/sync-psique.ts"], { stdio: "inherit" });
  console.log("✅ Pronto.");
}

main().catch((err) => {
  console.error("\n❌ Erro:", err?.body ?? err?.message ?? err);
  process.exit(1);
});
