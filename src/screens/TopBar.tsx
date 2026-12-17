import { useState } from "react";
import type { Ctx } from "../app";
import { CameraDialog } from "../components/CameraDialog";
import { Back, Camera, Gear, Gift, Star } from "../components/Icons";

export function Avatar({ src }: { src?: string }) {
  return src ? <img className="avatar" src={src} alt="" /> : <div className="avatar" aria-hidden="true" />;
}

export function TopBar({ data, mutate, go, back }: Ctx & { back?: boolean }) {
  const [camera, setCamera] = useState(false);
  return (
    <header className="topbar">
      {camera && (
        <CameraDialog
          onClose={() => setCamera(false)}
          onPhoto={(photo) => {
            mutate((d) => {
              d.profile.photo = photo;
            });
            setCamera(false);
          }}
        />
      )}
      <div className="row" style={{ gap: 14 }}>
        {back && (
          <button type="button" className="icon-btn" aria-label="Về bản đồ" onClick={() => go({ to: "map" })}>
            <Back />
          </button>
        )}
        <button
          type="button"
          className="avatar-btn"
          aria-label="Đổi ảnh đại diện"
          onClick={() => setCamera(true)}
        >
          <Avatar src={data.profile.photo} />
          <span className="avatar-cam" aria-hidden="true">
            <Camera size={18} />
          </span>
        </button>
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
