import { useCallback, useEffect, useState } from "react";
import { type AppData, load, save, type TopicId } from "./lib/storage";
import { Gate } from "./screens/Gate";
import { MapScreen } from "./screens/MapScreen";
import { Parent } from "./screens/Parent";
import { Play } from "./screens/Play";
import { Reward } from "./screens/Reward";
import { Stickers } from "./screens/Stickers";
import { Welcome } from "./screens/Welcome";

export type Screen =
  | { to: "welcome" }
  | { to: "map" }
  | { to: "play"; topic: TopicId; run: number }
  | { to: "reward"; topic: TopicId; sticker: string }
  | { to: "stickers" }
  | { to: "gate" }
  | { to: "parent" };

export type Mutate = (fn: (d: AppData) => void) => void;

export interface Ctx {
  data: AppData;
  mutate: Mutate;
  go: (s: Screen) => void;
}

export function App() {
  const [data, setData] = useState<AppData>(load);
  const [screen, setScreen] = useState<Screen>({ to: "welcome" });
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    setSaveFailed(!save(data));
  }, [data]);

  const mutate = useCallback<Mutate>((fn) => {
    setData((prev) => {
      const next = structuredClone(prev);
      fn(next);
      return next;
    });
  }, []);
  const go = useCallback((s: Screen) => {
    setScreen(s);
    window.scrollTo(0, 0);
  }, []);
  const ctx: Ctx = { data, mutate, go };

  return (
    <>
      {screen.to === "welcome" && <Welcome {...ctx} />}
      {screen.to === "map" && <MapScreen {...ctx} />}
      {screen.to === "play" && <Play key={`${screen.topic}-${screen.run}`} {...ctx} topic={screen.topic} />}
      {screen.to === "reward" && <Reward {...ctx} topic={screen.topic} sticker={screen.sticker} />}
      {screen.to === "stickers" && <Stickers {...ctx} />}
      {screen.to === "gate" && <Gate {...ctx} />}
      {screen.to === "parent" && <Parent {...ctx} replace={setData} />}
      {saveFailed && (
        <div className="toast" role="alert">
          Không lưu được (bộ nhớ trình duyệt đầy?). Ba vào Góc của ba để xuất file sao lưu.
        </div>
      )}
    </>
  );
}
