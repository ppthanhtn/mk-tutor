import type { Ctx } from "../app";
import { Back, Gear, Gift, Star } from "../components/Icons";

export function Avatar({ src }: { src?: string }) {
  return src ? <img className="avatar" src={src} alt="" /> : <div className="avatar" aria-hidden="true" />;
}

export function TopBar({ data, go, back }: Ctx & { back?: boolean }) {
  return (
    <header className="topbar">
      <div className="row" style={{ gap: 14 }}>
        {back && (
          <button type="button" className="icon-btn" aria-label="Về bản đồ" onClick={() => go({ to: "map" })}>
            <Back />
          </button>
        )}
        <Avatar src={data.profile.photo} />
        <div className="head" style={{ fontSize: 30 }}>
          {data.profile.name}
        </div>
      </div>
      <div className="row">
        <div className="pill">
          <Star />
          {data.progress.stars}
        </div>
        <button type="button" className="pill" onClick={() => go({ to: "stickers" })}>
          <Gift />
          {data.progress.stickers.length} quà
        </button>
        <button type="button" className="icon-btn" aria-label="Góc của ba" onClick={() => go({ to: "gate" })}>
          <Gear />
        </button>
      </div>
    </header>
  );
}
