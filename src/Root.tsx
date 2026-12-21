import { Composition } from "remotion";
import { MainVideo } from "./MainVideo";
import { scenes } from "./scenes.generated";
import { sizeFor } from "./types";
import { PsiqueEpisode } from "./psique/PsiqueEpisode";
import { episodes } from "./psique/episodes.generated";
import { VIDEO } from "./psique/theme";
import { toSec } from "./psique/time";

const FPS = 30;

export const RemotionRoot: React.FC = () => (
  <>
    {scenes.map((scene) => {
      const [width, height] = sizeFor(scene.aspectRatio);
      return (
        <Composition
          key={scene.id}
          id={scene.id}
          component={MainVideo}
          durationInFrames={Math.round(scene.durationInSeconds * FPS)}
          fps={FPS}
          width={width}
          height={height}
          defaultProps={{ scene }}
        />
      );
    })}

    {/* Série Psiquê Musical: vídeo completo + recortes de Reels de cada episódio (timelines privadas). */}
    {episodes.flatMap((bundle) => [
      <Composition
        key={bundle.config.fullCompositionId}
        id={bundle.config.fullCompositionId}
        component={PsiqueEpisode}
        durationInFrames={Math.round(bundle.config.durationInSeconds * VIDEO.fps)}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={{ bundle }}
      />,
      ...bundle.config.reels.map((reel) => {
        const from = toSec(reel.from);
        const to = toSec(reel.to);
        return (
          <Composition
            key={reel.id}
            id={reel.id}
            component={PsiqueEpisode}
            durationInFrames={Math.round((to - from) * VIDEO.fps)}
            fps={VIDEO.fps}
            width={VIDEO.width}
            height={VIDEO.height}
            defaultProps={{ bundle, rangeFrom: from, rangeTo: to }}
          />
        );
      }),
    ])}
  </>
);
