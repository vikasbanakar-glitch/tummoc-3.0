import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CameraOff,
  ChevronDown,
  QrCode,
  ScanLine,
  Search,
  Zap,
  ZapOff,
} from "lucide-react";

const BUS_PREFIXES = [
  "KA57F",
  "KA01F",
  "KA53F",
  "KA42F",
  "KA51AK",
  "KA51AJ",
  "KA41D",
  "KA42FA",
  "KA01FA",
  "KA51AH",
  "DU01AA",
  "KA01AR",
  "KAS7F",
  "KA01AQ",
];

// Set to false once real scanning is verified on your devices
const SHOW_DEMO_SCAN = true;
const DEMO_QR_PAYLOAD = "BMTC|BUS|KA57F2522";
const DEMO_BUS = "KA57F2522";

// Pulls a bus number such as KA57F2522 out of any QR payload.
// Falls back to the demo bus so scanning ANY QR code still completes.
const BUS_RE = /\b([A-Z]{2}[\s-]?\d{1,2}[A-Z]{0,2}[\s-]?\d{4})\b/;
function parseBusNumber(raw) {
  const m = String(raw ?? "").toUpperCase().match(BUS_RE);
  return m ? m[1].replace(/[\s-]/g, "") : DEMO_BUS;
}

// Tracks the visible viewport so the layout sits above the on-screen keyboard
function useViewportInfo() {
  const [info, setInfo] = useState({ height: null, keyboardOpen: false });

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => {
      const h = vv.height * vv.scale;
      setInfo({
        height: Math.round(h),
        keyboardOpen: window.innerHeight - h > 120,
      });
    };
    update();
    vv.addEventListener("resize", update);
    return () => vv.removeEventListener("resize", update);
  }, []);

  return info;
}

export default function ValidatePassPage({
  onBack = () => {},
  onVerified = () => {},
}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const trackRef = useRef(null);
  const digitRefs = useRef([]);
  const prefixRef = useRef("");
  const doneRef = useRef(false);
  const onVerifiedRef = useRef(onVerified);
  onVerifiedRef.current = onVerified;

  const [cameraState, setCameraState] = useState("starting"); // starting | ready | denied | unavailable
  const [caps, setCaps] = useState({ zoom: null, torch: false });
  const [zoom, setZoom] = useState(0); // 0-100
  const [torchOn, setTorchOn] = useState(false);

  const [prefix, setPrefix] = useState("");
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [pickerOpen, setPickerOpen] = useState(false);

  const { height: viewportHeight, keyboardOpen } = useViewportInfo();

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    trackRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  /* ---------- finish (scan / manual / demo) ---------- */
  const finish = useCallback(
    (bus) => {
      if (doneRef.current) return;
      doneRef.current = true;
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      stopCamera();
      onVerifiedRef.current(bus);
    },
    [stopCamera]
  );

  const handleBack = () => {
    doneRef.current = true;
    stopCamera();
    onBack();
  };

  /* ---------- camera stream ---------- */
  useEffect(() => {
    let cancelled = false;

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraState("unavailable");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (cancelled || doneRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;

        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => {});
        }
        const track = stream.getVideoTracks()[0];
        trackRef.current = track;

        const c = track.getCapabilities?.() ?? {};
        setCaps({
          zoom: c.zoom ? { min: c.zoom.min, max: c.zoom.max } : null,
          torch: Boolean(c.torch),
        });
        setCameraState("ready");
      } catch {
        if (!cancelled) setCameraState("denied");
      }
    }

    start();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [stopCamera]);

  /* ---------- live QR detection (BarcodeDetector, where supported) ---------- */
  useEffect(() => {
    if (cameraState !== "ready" || !("BarcodeDetector" in window)) {
      return;
    }
    let detector;
    try {
      detector = new window.BarcodeDetector({ formats: ["qr_code"] });
    } catch {
      return;
    }

    let stopped = false;
    let timer;
    const tick = async () => {
      if (stopped || doneRef.current) return;
      const video = videoRef.current;
      if (video && video.readyState >= 2) {
        try {
          const codes = await detector.detect(video);
          if (!stopped && codes.length > 0) {
            finish(parseBusNumber(codes[0].rawValue));
            return;
          }
        } catch {
          /* ignore frame errors and keep scanning */
        }
      }
      timer = setTimeout(tick, 250);
    };
    timer = setTimeout(tick, 250);

    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [cameraState, finish]);

  /* ---------- zoom & torch ---------- */
  const handleZoom = (e) => {
    const value = Number(e.target.value);
    setZoom(value);
    if (caps.zoom && trackRef.current) {
      const target =
        caps.zoom.min + ((caps.zoom.max - caps.zoom.min) * value) / 100;
      trackRef.current
        .applyConstraints({ advanced: [{ zoom: target }] })
        .catch(() => {});
    }
  };
  // Digital zoom fallback when the camera has no hardware zoom
  const digitalScale = caps.zoom ? 1 : 1 + (zoom / 100) * 1.5;

  const toggleTorch = async () => {
    if (!caps.torch || !trackRef.current) return;
    const next = !torchOn;
    try {
      await trackRef.current.applyConstraints({ advanced: [{ torch: next }] });
      setTorchOn(next);
    } catch {
      /* torch not available */
    }
  };

  /* ---------- prefix picker ---------- */
  const openPicker = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setPickerOpen(true);
  };

  const selectPrefix = (p) => {
    prefixRef.current = p; // ref first so the digit box guard sees it
    setPrefix(p);
    setPickerOpen(false);
    digitRefs.current[0]?.focus(); // same user gesture, so the keyboard opens
  };

  useEffect(() => {
    if (!pickerOpen) return;
    const onKey = (e) => e.key === "Escape" && setPickerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pickerOpen]);

  /* ---------- 4-digit entry ---------- */
  const focusDigit = (i) => digitRefs.current[i]?.focus();

  const handleDigitChange = (i, e) => {
    const v = e.target.value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[i] = v;
    setDigits(next);
    if (!v) return;

    if (i < 3) focusDigit(i + 1);
    if (next.every(Boolean)) {
      finish(`${prefixRef.current}${next.join("")}`);
    }
  };

  const handleDigitKeyDown = (i, e) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      e.preventDefault();
      const next = [...digits];
      next[i - 1] = "";
      setDigits(next);
      focusDigit(i - 1);
    } else if (e.key === "ArrowLeft" && i > 0) {
      focusDigit(i - 1);
    } else if (e.key === "ArrowRight" && i < 3) {
      focusDigit(i + 1);
    }
  };

  return (
    <div
      className="relative w-full overflow-hidden bg-neutral-900"
      style={{ height: viewportHeight ? `${viewportHeight}px` : "100dvh" }}
    >
      {/* ---------------- Camera layer ---------------- */}
      <div className="absolute inset-0 overflow-hidden">
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ transform: `scale(${digitalScale})` }}
          autoPlay
          muted
          playsInline
        />

        {cameraState !== "ready" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-b from-slate-700 to-slate-900 px-8 text-center text-white/80">
            {cameraState === "starting" ? (
              <p className="text-sm">Starting camera…</p>
            ) : (
              <>
                <CameraOff size={28} />
                <p className="text-sm">Camera unavailable</p>
                <p className="text-xs text-white/60">
                  Allow camera access, tap Demo scan, or enter the bus number
                  below.
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* ---------------- UI layer ---------------- */}
      <div className="relative z-10 flex h-full flex-col">
        {/* Camera overlays */}
        <div className="relative min-h-0 flex-1">
          <div className="pt-[calc(env(safe-area-inset-top)+0.25rem)]">
            <button
              type="button"
              aria-label="Back"
              onClick={handleBack}
              className="ml-2 flex h-10 w-10 items-center justify-center text-white drop-shadow"
            >
              <ArrowLeft size={22} />
            </button>

            {!keyboardOpen && (
              <>
                <div className="mx-3 mt-1 flex items-center gap-3 rounded-xl bg-white/90 py-2 pl-2 pr-4 shadow-sm backdrop-blur">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-white">
                    <QrCode size={16} />
                  </span>
                  <p className="flex-1 text-center text-[13px] text-[#3B3F8F]">
                    Enter bus number or Scan QR to validate
                  </p>
                </div>

                {SHOW_DEMO_SCAN && (
                  <div className="mx-3 mt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => finish(parseBusNumber(DEMO_QR_PAYLOAD))}
                      className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 text-xs text-white backdrop-blur active:bg-black/60"
                    >
                      <ScanLine size={14} />
                      Demo scan
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Zoom slider + torch */}
          {!keyboardOpen && (
            <div className="absolute inset-x-3 bottom-3 flex items-center gap-3">
              <div className="flex h-11 flex-1 items-center gap-3 rounded-full bg-neutral-800/90 px-4">
                <Search size={16} className="shrink-0 text-white" />
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={zoom}
                  onChange={handleZoom}
                  aria-label="Zoom"
                  className="h-4 w-full cursor-pointer appearance-none bg-transparent
                    [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-white/30
                    [&::-webkit-slider-thumb]:-mt-[5px] [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white
                    [&::-moz-range-track]:h-1 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-white/30
                    [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white"
                />
              </div>

              <button
                type="button"
                onClick={toggleTorch}
                aria-label="Toggle flash"
                aria-pressed={torchOn}
                title={
                  caps.torch
                    ? "Toggle flash"
                    : "Flash not supported on this device"
                }
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-neutral-800/90 text-white ${
                  caps.torch ? "" : "opacity-60"
                }`}
              >
                {torchOn ? <Zap size={18} /> : <ZapOff size={18} />}
              </button>
            </div>
          )}
        </div>

        {/* Bottom sheet */}
        <div className="min-h-[300px] rounded-t-3xl bg-white px-5 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] pt-2.5 shadow-[0_-8px_24px_rgba(0,0,0,0.15)]">
          <div className="mx-auto h-1 w-10 rounded-full bg-slate-300" />

          <h2 className="mt-4 text-lg text-[#0F2A33]">Enter bus number</h2>

          <button
            type="button"
            onClick={openPicker}
            aria-haspopup="listbox"
            aria-expanded={pickerOpen}
            className="mx-auto mt-5 flex w-[72%] min-w-[240px] items-center justify-between rounded-lg border-[1.5px] border-slate-400/70 bg-white px-4 py-3 text-[15px]"
          >
            <span
              className={`flex-1 text-center ${
                prefix ? "font-medium text-[#0F2A33]" : "text-slate-400"
              }`}
            >
              {prefix || "Select bus number prefix"}
            </span>
            <ChevronDown size={18} className="shrink-0 text-[#0F2A33]" />
          </button>

          <div className="mt-6 flex justify-center gap-4">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => (digitRefs.current[i] = el)}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                value={d}
                readOnly={!prefix}
                aria-label={`Bus number digit ${i + 1}`}
                onPointerDown={(e) => {
                  // No prefix yet: open the picker instead of focusing
                  if (!prefixRef.current) {
                    e.preventDefault();
                    openPicker();
                  }
                }}
                onFocus={(e) => e.target.select()}
                onChange={(e) => handleDigitChange(i, e)}
                onKeyDown={(e) => handleDigitKeyDown(i, e)}
                className="h-[46px] w-[46px] rounded-lg bg-[#E4E4E4] text-center text-xl text-[#0F2A33] caret-[#0F2A33] outline-none focus:bg-[#DCDCDC] focus:ring-1 focus:ring-[#17B2C2]"
              />
            ))}
          </div>
        </div>
      </div>

      {/* ---------------- Prefix picker ---------------- */}
      {pickerOpen && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/10"
          onClick={() => setPickerOpen(false)}
        >
          <div
            role="listbox"
            aria-label="Select bus number prefix"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[58%] w-[68%] overflow-y-auto overscroll-contain rounded-2xl bg-white shadow-xl"
          >
            <div className="px-4 py-3.5 text-center text-[15px] text-[#0F2A33]">
              Select bus number prefix
            </div>
            {BUS_PREFIXES.map((p) => (
              <div key={p} className="px-2">
                <button
                  type="button"
                  role="option"
                  aria-selected={p === prefix}
                  onClick={() => selectPrefix(p)}
                  className={`w-full border-t border-slate-300 py-3.5 text-center text-[15px] active:bg-slate-100 ${
                    p === prefix
                      ? "font-semibold text-[#13808C]"
                      : "text-[#0F2A33]"
                  }`}
                >
                  {p}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}