import { useEffect, useRef, useState } from "react";
import { fileToSquareJpeg, toSquareJpeg } from "../lib/image";

/**
 * Takes a photo with the webcam. When there is no camera (or permission is refused) it offers
 * picking a picture file instead.
 */
export function CameraDialog({
  onPhoto,
  onClose,
}: {
  onPhoto: (dataUrl: string) => void;
  onClose: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<"starting" | "live" | "none">("starting");
  const [bad, setBad] = useState(false);

  useEffect(() => {
    let stream: MediaStream | undefined;
    let cancelled = false;
    if (!navigator.mediaDevices?.getUserMedia) {
      setState("none");
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "user", width: 640, height: 640 }, audio: false })
      .then((s) => {
        if (cancelled) {
          for (const t of s.getTracks()) t.stop();
          return;
        }
        stream = s;
        if (video.current) {
          video.current.srcObject = s;
          void video.current.play();
        }
        setState("live");
      })
      .catch(() => setState("none"));
    return () => {
      cancelled = true;
      for (const t of stream?.getTracks() ?? []) t.stop();
    };
  }, []);

  const snap = () => {
    const v = video.current;
    if (!v?.videoWidth) return;
    onPhoto(toSquareJpeg(v, v.videoWidth, v.videoHeight, true));
  };

  const pick = async (f: File | undefined) => {
    if (!f) return;
    try {
      onPhoto(await fileToSquareJpeg(f));
    } catch {
      setBad(true);
    }
  };

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Chụp hình">
      <div className="card camera-box">
        {state === "starting" && <p className="muted">Đang mở máy ảnh… (bấm “Cho phép” nếu máy hỏi)</p>}
        {state !== "none" ? (
          <video ref={video} muted playsInline />
        ) : (
          <p className="head" style={{ fontSize: 26 }}>
            Bấm nút dưới để chụp hoặc chọn ảnh nhé.
          </p>
        )}
        {bad && <p className="muted">Không đọc được ảnh này, chọn ảnh khác nhé.</p>}
        <div className="row" style={{ justifyContent: "center" }}>
          {state === "live" && (
            <button type="button" className="btn btn-yellow btn-big" onClick={snap}>
              Chụp!
            </button>
          )}
          <button type="button" className="btn btn-sm" onClick={() => file.current?.click()}>
            {state === "none" ? "Chụp / chọn ảnh" : "Chọn ảnh"}
          </button>
          <button type="button" className="btn btn-sm" onClick={onClose}>
            Đóng
          </button>
        </div>
        <input
          ref={file}
          type="file"
          accept="image/*"
          capture="user"
          hidden
          onChange={(e) => void pick(e.target.files?.[0])}
        />
      </div>
    </div>
  );
}
