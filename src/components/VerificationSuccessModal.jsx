import { useEffect, useRef } from "react";

// ~2.05s infinite loop matching the reference video:
// dot -> ring + expanding fill -> full green disc -> check draws -> hold -> clear -> repeat
const LOOP = "2.05s";

const CSS = `
@keyframes vsm-fade {
  from { opacity: 0 }
  to { opacity: 1 }
}

@keyframes vsm-rise {
  from { opacity: 0; transform: translateY(10px) scale(.97) }
  to { opacity: 1; transform: none }
}

@keyframes vsm-core {
  0%     { transform: scale(.16); opacity: 0 }
  4%     { transform: scale(.22); opacity: 1 }
  18%    { transform: scale(.55); opacity: 1 }
  22%    { transform: scale(.14); opacity: 1 }
  34%    { transform: scale(.42); opacity: 1 }
  48%    { transform: scale(1);   opacity: 1 }
  78%    { transform: scale(1);   opacity: 1 }
  80%    { transform: scale(1);   opacity: 0 }
  100%   { transform: scale(1);   opacity: 0 }
}

@keyframes vsm-ring {
  0%, 19%  { opacity: 0; transform: scale(.5); border-width: 4px }
  22%      { opacity: 0.95; transform: scale(.75); border-width: 4px }
  35%      { opacity: 0.45; transform: scale(1.02); border-width: 2px }
  45%, 100%{ opacity: 0; transform: scale(1.12); border-width: 1px }
}

@keyframes vsm-check {
  0%, 44%  { stroke-dashoffset: 1; opacity: 0 }
  46%      { stroke-dashoffset: 1; opacity: 1 }
  64%      { stroke-dashoffset: 0; opacity: 1 }
  78%      { stroke-dashoffset: 0; opacity: 1 }
  80%, 100%{ stroke-dashoffset: 0; opacity: 0 }
}

.vsm-backdrop { animation: vsm-fade .2s ease-out both }
.vsm-card     { animation: vsm-rise .25s ease-out both }

.vsm-core,
.vsm-ring,
.vsm-check {
  animation-duration: ${LOOP};
  animation-iteration-count: infinite;
  animation-timing-function: ease-in-out;
}

.vsm-core  {
  animation-name: vsm-core;
  transform-origin: center;
}

.vsm-ring  {
  animation-name: vsm-ring;
  transform-origin: center;
  box-sizing: border-box;
  border-style: solid;
  border-color: #22B563;
}

.vsm-check {
  animation-name: vsm-check;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  opacity: 0;
}
`;

function Row({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-2 leading-6">
      <span className="shrink-0 pl-1 text-[13px] font-normal text-[#7D8990]">
        {label}
      </span>
      <span className="text-right text-[15px] font-semibold text-[#0F2A33]">
        {value}
      </span>
    </div>
  );
}

export default function VerificationSuccessModal({
  passNumber = "—",
  passType = "—",
  validTill = "—",
  fare = "—",
  onOk = () => {},
}) {
  const okRef = useRef(null);

  useEffect(() => {
    okRef.current?.focus();
  }, []);

  return (
    <div
      className="fixed inset-x-0 top-0 z-50 flex h-dvh justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vsm-title"
    >
      <style>{CSS}</style>

      <div className="vsm-backdrop flex h-full w-full max-w-[380px] items-center justify-center bg-black/50 px-3">
        <div className="vsm-card w-full max-w-[354px] rounded-xl bg-white px-4 pb-4 pt-5 text-center shadow-lg">
          {/* Looping badge: dot -> ring + fill -> green disc -> checkmark -> repeat */}
          <div className="relative mx-auto h-[56px] w-[56px]" aria-hidden="true">
            <span className="vsm-ring absolute inset-0 rounded-full" />
            <span className="vsm-core absolute inset-0 rounded-full bg-[#22B563]" />
            <svg
              className="absolute inset-0"
              width="56"
              height="56"
              viewBox="0 0 56 56"
            >
              <path
                className="vsm-check"
                d="M17.5 29 L24.8 36.2 L39 20.5"
                pathLength="1"
                fill="none"
                stroke="#ffffff"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <h2
            id="vsm-title"
            className="mt-3.5 text-[19px] font-extrabold leading-snug text-[#0A1D24]"
          >
            <span className="block">Self verification done</span>
            <span className="block">successfully</span>
          </h2>

          <div className="mt-4 space-y-1 text-left">
            <Row label="Pass number" value={passNumber} />
            <Row label="Pass type" value={passType} />
            <Row label="Pass valid till" value={validTill} />
          </div>

          <div className="mt-3 border-t border-slate-300/80" />

          <div className="mt-2.5 flex items-baseline justify-between text-[#0A1D24]">
            <span className="pl-1 text-[17.5px] font-extrabold">Pass fare</span>
            <span className="text-[17.5px] font-extrabold">{fare}</span>
          </div>

          <button
            ref={okRef}
            type="button"
            onClick={onOk}
            className="mt-4 w-full rounded-lg bg-[#13c2d4] py-3.5 text-[16px] font-semibold text-white shadow-md outline-none transition-colors hover:bg-[#14A8B6] active:bg-[#129AA7]"
          >
            Okay
          </button>
        </div>
      </div>
    </div>
  );
}