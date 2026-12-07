import { useState } from "react";
import { ChevronDown, XCircle } from "lucide-react";
import PageHeader from "../components/PageHeader";
import Mascot from "../components/Mascot";
import TakeSelfieModal from "../components/TakeSelfieModal";
import { ID_TYPES } from "../data/passCatalog";

function SelfiePlaceholder() {
  return (
    <svg viewBox="0 0 72 72" className="h-full w-full" aria-hidden="true">
      <rect width="72" height="72" fill="#E4E4E4" />
      <circle cx="36" cy="27" r="13" fill="#A9A9A9" />
      <path d="M8 72 q0 -28 28 -28 q28 0 28 28z" fill="#A9A9A9" />
      <rect x="22" y="33" width="26" height="20" rx="3" fill="#0E2F3B" />
      <rect x="27" y="30" width="9" height="4" rx="1" fill="#0E2F3B" />
      <circle cx="35" cy="43" r="6" fill="#E4E4E4" />
      <circle cx="35" cy="43" r="3.4" fill="#0E2F3B" />
      <circle cx="51" cy="31" r="7" fill="#C9C9C9" />
      <path d="M51 27.5v7M47.5 31h7" stroke="#0E2F3B" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function PassengerVerificationPage({
  draft,
  onDraftChange = () => {},
  onBack = () => {},
  onContinue = () => {},
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  const hasSelfie = Boolean(draft.selfieUrl);
  const hasId = Boolean(draft.idType);
  const idOk = draft.idNumber.length === 4;
  const canConfirm = hasSelfie && hasId && idOk;

  let message = null;
  if (!hasSelfie) message = "Please upload your selfie image";
  else if (!hasId) message = "Please select your ID type";
  else if (draft.idNumber.length > 0 && !idOk)
    message = "Please enter the last 4 characters of your ID";

  const idBox = hasId ? "bg-[#E6F6EA]" : "bg-[#F2F4F5]";

  const chooseType = (type) => {
    if (type !== draft.idType) onDraftChange({ idType: type, idNumber: "" });
    setPickerOpen(false);
  };

  return (
    <div className="min-h-dvh w-full bg-white pb-8">
      <PageHeader title="Passenger verification" onBack={onBack} />

      <section className="mx-4 mt-6 rounded-xl border border-gray-100 bg-white p-4 shadow-md">
        <p className="text-sm text-[#E4606D]">
          Please provide accurate details, all fields are mandatory.
        </p>

        <h2 className="mt-3 text-lg text-[#0F2A33]">Upload Selfie</h2>

        <div className="mt-4 flex items-start gap-4">
          <button
            type="button"
            aria-label="Upload selfie"
            onClick={() => setCameraOpen(true)}
            className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-full"
          >
            {hasSelfie ? (
              <img
                src={draft.selfieUrl}
                alt="Your selfie"
                className="h-full w-full object-cover"
              />
            ) : (
              <SelfiePlaceholder />
            )}
          </button>

          <div className="flex min-w-0 flex-1 flex-col items-end">
            <p className="self-start text-sm text-[#0F2A33]">
              Take a selfie using your phone camera
            </p>
            <Mascot size={44} className="mt-1" />
          </div>
        </div>

        <h2 className="mt-3 text-lg text-[#0F2A33]">ID Type</h2>
        <div className="mt-3 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className={`min-w-[120px] rounded-lg px-4 py-3 text-left text-base text-[#0F2A33] ${idBox}`}
          >
            {draft.idType || "Select ID Type"}
          </button>
          <button
            type="button"
            aria-label="Choose ID type"
            onClick={() => setPickerOpen(true)}
            className={`flex h-[46px] w-[38px] items-center justify-center rounded-lg text-[#0F2A33] ${idBox}`}
          >
            <ChevronDown size={18} />
          </button>
        </div>

        {hasId && (
          <>
            <h2 className="mt-5 text-lg text-[#0F2A33]">
              Enter ID Number (Last 4 digits)
            </h2>
            <input
              type="text"
              value={draft.idNumber}
              maxLength={4}
              autoComplete="off"
              autoCapitalize="characters"
              onChange={(e) =>
                onDraftChange({
                  idNumber: e.target.value.replace(/[^A-Za-z0-9]/g, "").toUpperCase(),
                })
              }
              className="mt-3 w-full rounded-lg bg-[#E6F6EA] px-4 py-3 text-base text-[#0F2A33] shadow-sm outline-none focus:ring-2 focus:ring-[#17B2C2]/50"
            />
          </>
        )}
      </section>

      {message && (
        <p className="mt-6 px-4 text-center text-base font-semibold text-[#C62828]">
          {message}
        </p>
      )}

      <button
        type="button"
        disabled={!canConfirm}
        onClick={onContinue}
        className={`mx-4 mt-5 w-[calc(100%-2rem)] rounded-md py-4 text-[17px] tracking-[0.2em] shadow-md ${
          canConfirm
            ? "bg-[#06353D] text-white active:opacity-90"
            : "cursor-not-allowed bg-[#E0E0E0] text-[#8E8E8E] shadow-none"
        }`}
      >
        Confirm
      </button>

      {/* ID type picker */}
      {pickerOpen && (
        <div
          className="fixed inset-x-0 top-0 z-50 flex h-dvh justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Select ID Type"
        >
          <div
            className="flex h-full w-full max-w-[380px] items-center justify-center bg-black/55 px-3.5"
            onClick={() => setPickerOpen(false)}
          >
            <div
              className="w-full rounded-[28px] bg-white px-5 pb-5 pt-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xl text-[#0F2A33]">Select ID Type</h3>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setPickerOpen(false)}
                  className="text-[#0F2A33]"
                >
                  <XCircle size={26} strokeWidth={1.6} />
                </button>
              </div>

              <ul className="mt-3">
                {ID_TYPES.map((type) => (
                  <li key={type}>
                    <button
                      type="button"
                      onClick={() => chooseType(type)}
                      className="flex w-full items-center gap-5 px-1 py-3 text-left text-xl text-[#0F2A33]"
                    >
                      <span
                        className={`h-[22px] w-[22px] shrink-0 rounded-full bg-[#0E2F3B] ${
                          type === draft.idType
                            ? "ring-2 ring-[#17B2C2] ring-offset-2"
                            : ""
                        }`}
                      />
                      {type}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Selfie camera */}
      {cameraOpen && (
        <TakeSelfieModal
          onClose={() => setCameraOpen(false)}
          onCapture={(dataUrl) => {
            onDraftChange({ selfieUrl: dataUrl });
            setCameraOpen(false);
          }}
        />
      )}
    </div>
  );
}