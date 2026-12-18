import { useCallback, useEffect, useState } from "react";
import { type AppData, load, save, type TopicId } from "./lib/storage";
import { RESUMED_AFTER_UPDATE, useAutoUpdate } from "./lib/update";
import { Gate } from "./screens/Gate";
import { LevelDone } from "./screens/LevelDone";
import { Parent } from "./screens/Parent";
import { Play } from "./screens/Play";
import { Saga } from "./screens/Saga";
import { Stickers } from "./screens/Stickers";
import { Welcome } from "./screens/Welcome";

export type Screen =
  | { to: "welcome" }
  | { to: "map"; open?: number }
  | { to: "play"; level: number; run: number }
  | {
      to: "levelDone";
      level: number;
      topic: TopicId;
      firstTry: number;
      size: number;
      stars: 1 | 2 | 3;
      passed: boolean;
      best: number;
      sticker?: string;
    }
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
  // Signed in (or just reloaded for an update): straight to the map, never the first screen again.
  const [screen, setScreen] = useState<Screen>(() =>
    (data.signedIn || RESUMED_AFTER_UPDATE) && data.profile.name && data.profile.photo
      ? { to: "map" }
      : { to: "welcome" },
  );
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
  // A new version is switched to only on the map, never in the middle of a level or the setup.
  useAutoUpdate(screen.to === "map");

  return (
    <>
      {screen.to === "welcome" && <Welcome {...ctx} />}
      {screen.to === "map" && <Saga key={screen.open ?? 0} {...ctx} open={screen.open} />}
      {screen.to === "play" && <Play key={`${screen.level}-${screen.run}`} {...ctx} level={screen.level} />}
      {screen.to === "levelDone" && <LevelDone {...ctx} {...screen} />}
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
