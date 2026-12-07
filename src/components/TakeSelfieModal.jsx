import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CameraOff,
  Check,
  ImagePlus,
  SwitchCamera,
  X,
} from "lucide-react";
import Mascot from "./Mascot";

const OUT_SIZE = 640;

// Centre-crops any image/video source to a square JPEG data URL
function toSquareDataUrl(source, width, height) {
  const side = Math.min(width, height);
  const sx = (width - side) / 2;
  const sy = (height - side) / 2;
  const out = Math.min(OUT_SIZE, side);
  const canvas = document.createElement("canvas");
  canvas.width = out;
  canvas.height = out;
  canvas.getContext("2d").drawImage(source, sx, sy, side, side, 0, 0, out, out);
  return canvas.toDataURL("image/jpeg", 0.86);
}

function Tips({ onClose }) {
  const dos = ["Keep a straight face", "Take the picture in good lighting"];
  const donts = ["Cover your face", "Wear a cap/scarf/sunglasses", "Make funny faces"];

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 px-8">
      <div className="w-full max-w-[300px] rounded-lg bg-white px-6 pb-6 pt-5">
        <div className="flex justify-center">
          <Mascot size={58} />
        </div>

        <h3 className="mt-3 text-[20px] font-semibold text-[#0F2A33]">Do&apos;s</h3>
        <ul className="mt-3 space-y-4">
          {dos.map((t) => (
            <li key={t} className="flex items-center gap-3 text-[16px] text-[#0F2A33]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#4CAF50] text-white">
                <Check size={16} strokeWidth={3.5} />
              </span>
              {t}
            </li>
          ))}
        </ul>

        <h3 className="mt-6 text-[20px] font-semibold text-[#0F2A33]">Don&apos;ts</h3>
        <ul className="mt-3 space-y-3">
          {donts.map((t) => (
            <li key={t} className="flex items-center gap-3 text-[16px] text-[#0F2A33]">
              <X size={24} strokeWidth={3} className="shrink-0 text-[#E53935]" />
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#06353D] px-9 py-3 text-[16px] tracking-wide text-white shadow-md active:opacity-90"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TakeSelfieModal({
  onCapture = () => {},
  onClose = () => {},
}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);

  const [facing, setFacing] = useState("user"); // front camera first
  const [status, setStatus] = useState("starting"); // starting | ready | error
  const [attempt, setAttempt] = useState(0);
  const [showTips, setShowTips] = useState(true);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  /* ---- start / restart the camera ---- */
  useEffect(() => {
    let cancelled = false;
    stopStream(); // release the previous camera before opening another
    setStatus("starting");

    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus("error");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facing },
            width: { ideal: 1280 },
            height: { ideal: 1280 },
          },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => {});
        }
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [facing, attempt, stopStream]);

  // Always release the camera when the modal closes
  useEffect(() => stopStream, [stopStream]);

  /* ---- actions ---- */
  const handleShutter = () => {
    const video = videoRef.current;
    if (status !== "ready" || !video || !video.videoWidth) return;
    onCapture(toSquareDataUrl(video, video.videoWidth, video.videoHeight));
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      onCapture(toSquareDataUrl(img, img.naturalWidth, img.naturalHeight));
      URL.revokeObjectURL(url);
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  };

  return (
    <div
      className="fixed inset-x-0 top-0 z-[60] flex h-dvh justify-center bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-label="Take selfie"
    >
      <div className="relative flex h-full w-full max-w-[380px] flex-col bg-black">
        {/* Header */}
        <header className="z-10 flex h-[calc(3.5rem+env(safe-area-inset-top))] shrink-0 items-center justify-between bg-[#06353D] px-4 pt-[env(safe-area-inset-top)]">
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Back"
              onClick={onClose}
              className="-ml-1 p-1 text-white"
            >
              <ArrowLeft size={22} />
            </button>
            <h2 className="text-base font-medium text-white">Take Selfie</h2>
          </div>
          <button
            type="button"
            onClick={() => setShowTips(true)}
            className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-[14px] text-[#0F2A33]"
          >
            Instructions
            <span className="inline-block border-y-[4px] border-l-[6px] border-y-transparent border-l-[#0F2A33]" />
          </button>
        </header>

        {/* Camera */}
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ transform: facing === "user" ? "scaleX(-1)" : undefined }}
            autoPlay
            muted
            playsInline
          />

          {status !== "ready" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-b from-slate-700 to-slate-900 px-8 text-center text-white/85">
              {status === "starting" ? (
                <p className="text-sm">Starting camera…</p>
              ) : (
                <>
                  <CameraOff size={30} />
                  <p className="text-sm">
                    Camera unavailable. Allow camera access, or upload a photo
                    instead.
                  </p>
                  <div className="mt-1 flex flex-col items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-[#0F2A33]"
                    >
                      <ImagePlus size={18} />
                      Upload a photo
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttempt((n) => n + 1)}
                      className="text-xs text-white/70 underline"
                    >
                      Try camera again
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Shutter */}
          <button
            type="button"
            aria-label="Take photo"
            onClick={handleShutter}
            disabled={status !== "ready"}
            className="absolute bottom-[calc(1.5rem+env(safe-area-inset-bottom))] left-1/2 h-[66px] w-[66px] -translate-x-1/2 rounded-full border-[3px] border-white p-[3px] disabled:opacity-40"
          >
            <span className="block h-full w-full rounded-full bg-white ring-1 ring-black/50" />
          </button>

          {/* Switch camera */}
          <button
            type="button"
            aria-label="Switch camera"
            onClick={() => setFacing((f) => (f === "user" ? "environment" : "user"))}
            className="absolute bottom-[calc(1.75rem+env(safe-area-inset-bottom))] right-4 flex h-11 w-11 items-center justify-center rounded-full bg-neutral-900/85 text-white"
          >
            <SwitchCamera size={20} />
          </button>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="user"
          className="hidden"
          onChange={handleFile}
        />

        {showTips && <Tips onClose={() => setShowTips(false)} />}
      </div>
    </div>
  );
}