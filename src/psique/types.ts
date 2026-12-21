// Schema de um episódio Psiquê Musical (lido de prompts/privados/<episodio>.timeline.json).
import type { PaletteTone } from "./theme";

/** Tempo: segundos (ex.: 165.5) ou texto "mm:ss" / "mm:ss.d" (ex.: "02:45" ou "02:45.5"). */
export type TimeValue = number | string;

export type TextCue = {
  at: TimeValue;
  text: string;
  /** Some neste tempo (padrão: até a próxima frase ou fim da cena). */
  until?: TimeValue;
  /** "gold" deixa a frase dourada; "italic" usa a serif em itálico. */
  style?: "normal" | "gold" | "italic";
};

export type PillCue = {
  at: TimeValue;
  label: string;
  tone: PaletteTone;
  until?: TimeValue;
};

/** Destaque sincronizado com a narração (spotlight de máscara, feixe de luz, palavra-chave). */
export type HighlightCue = {
  at: TimeValue;
  /** Alvo do destaque: id da máscara, palavra do feixe etc. */
  target: string;
  label?: string;
  tone?: PaletteTone;
};

/** Mudança da temperatura de luz ambiente (cenas de vinil). */
export type LightCue = { at: TimeValue; tone: PaletteTone };

export type Transition = "focalRack" | "cut";

type SceneBase = {
  id: string;
  start: TimeValue;
  /** Fim exclusivo da cena (o início da próxima). */
  end: TimeValue;
  chapter?: string;
  /** Transição de entrada (padrão: focalRack). */
  transitionIn?: Transition;
  /** Acentua a ondulação do rodapé (ex.: 1.8 no refrão). Padrão 1. */
  footerIntensity?: number;
  title?: TextCue;
  subtitle?: TextCue;
  captions?: TextCue[];
  pills?: PillCue[];
};

export type IllustrationLayer = {
  /** "soft": borda esfumada leve (cartões com texto nas laterais). */
  feather?: "soft";
  /** Caminho dentro de public/ (ex.: "assets/privados/ilustracoes/janela.png"). */
  src: string;
  /** Deslocamento de parallax em px ao longo da cena (positivo = sobe). */
  parallax?: number;
  scale?: number;
  offsetX?: number;
  offsetY?: number;
};

export type IllustrationScene = SceneBase & {
  kind: "illustration";
  layers: IllustrationLayer[];
  /** Altura da área da ilustração em px (padrão 780). */
  frameHeight?: number;
  /** Anéis concêntricos girando (Metacognição). */
  rings?: boolean;
  /** Tonalidade da luz sobre a ilustração (Lente do Espelho). */
  lightTone?: PaletteTone | "neutral";
  /** Desfoque da ilustração em px (fundos de "vozes em cena"). */
  blur?: number;
  /** Silhueta do observador (plateia) na base da cena. */
  observer?: boolean;
};

export type ClipScene = SceneBase & {
  kind: "clip";
  /** Clipes de IA em sequência (public/assets/privados/clips/<id>.mp4). */
  /** focusY: altura (0–100%) do vídeo que fica no centro do quadro (padrão 50). */
  clips: { id: string; seconds: number; focusY?: number }[];
  /** Ilustração usada enquanto o clipe ainda não existe. */
  fallback?: IllustrationLayer;
};

export type VinylScene = SceneBase & {
  kind: "vinyl";
  /** Capa do álbum ao lado do disco (abertura). */
  cover?: IllustrationLayer;
  discLabel?: string;
  lightCues?: LightCue[];
  /** Abertura com caixa de presente revelando a capa e o disco. */
  intro?: "giftBox";
  /** Notas musicais flutuando sobre o disco. */
  notes?: boolean;
};

/** Prisma: um feixe de luz entra e se divide em partes que acendem com a narração. */
export type PrismScene = SceneBase & {
  kind: "prism";
  beams: HighlightCue[];
};

/** Ponto da câmera sobre a imagem do palco: x/y de 0 a 1 (foco) e zoom (1 = palco inteiro). */
export type CameraKey = { at: TimeValue; x: number; y: number; zoom: number };

/** Palco único com câmera contínua (aproxima e desliza entre as máscaras, sem cortes). */
export type StageCameraScene = SceneBase & {
  kind: "stageCamera";
  stage: IllustrationLayer;
  keys: CameraKey[];
  /** Silhueta iluminada do observador entre estes tempos. */
  observer?: { at: TimeValue; until?: TimeValue };
};

export type MaskRef = { id: string; src: string };

/** Máscaras soltas: em fileira, orbitando o emblema ou com uma delas em destaque. */
export type MaskRowScene = SceneBase & {
  kind: "maskRow";
  mode: "row" | "orbit" | "highlight";
  masks: MaskRef[];
  /** Máscara em destaque (modo highlight). */
  focus?: string;
  /** Emblema no centro da órbita. */
  emblem?: string;
};

export type MaskDef = {
  id: string;
  src: string;
  label: string;
  /** Pílula que aparece sob a máscara depois do morph. */
  role?: string;
  roleTone?: PaletteTone;
  enterAt: TimeValue;
};

export type MaskTheaterScene = SceneBase & {
  kind: "maskTheater";
  heading?: string;
  masks: MaskDef[];
  morphAt: TimeValue;
  audience?: IllustrationLayer;
  spotlights: HighlightCue[];
};

export type StageBeamsScene = SceneBase & {
  kind: "stageBeams";
  stage?: IllustrationLayer;
  beams: HighlightCue[];
};

export type AuthorNoteStanza = {
  at: TimeValue;
  lines: string[];
  /** Palavras com brilho dourado. */
  keywords?: string[];
  emphasis?: boolean;
};

export type AuthorNoteScene = SceneBase & {
  kind: "authorNote";
  label?: string;
  backgroundClip?: { id: string; seconds: number };
  emblem?: string;
  stanzas: AuthorNoteStanza[];
  /** "scroll": versos acumulam e sobem, linha ativa em destaque. Padrão: estrofes que se substituem. */
  mode?: "stanzas" | "scroll";
  signature?: { at: TimeValue; lines: string[] };
};

export type CreditLine = { role: string; name: string };

export type LogoOutroScene = SceneBase & {
  kind: "logoOutro";
  logo: string;
  name: string;
  contacts?: string[];
  tagline?: string[];
  creditsAt?: TimeValue;
  creditsTitle?: string;
  credits?: CreditLine[];
  legal?: string[];
};

export type SceneCue =
  | IllustrationScene
  | ClipScene
  | VinylScene
  | MaskTheaterScene
  | StageBeamsScene
  | AuthorNoteScene
  | LogoOutroScene
  | PrismScene
  | StageCameraScene
  | MaskRowScene;

export type ReelSliceConfig = {
  /** Id da composição no Remotion (letras, números e hífen). */
  id: string;
  from: TimeValue;
  to: TimeValue;
};

export type EpisodeAudio = {
  mode: "scratch" | "master";
  scratchFile: string;
  masterFile: string;
  volume?: number;
};

export type EpisodeConfig = {
  id: string;
  title: string;
  durationInSeconds: number;
  header: { title: string; subtitle: string; emblem?: string };
  audio: EpisodeAudio;
  /** Id da composição do vídeo completo. */
  fullCompositionId: string;
  reels: ReelSliceConfig[];
  scenes: SceneCue[];
};

/** Gerado por scripts/sync-psique.ts: episódio + quais arquivos de public/ existem. */
export type EpisodeBundle = { config: EpisodeConfig; available: string[] };
