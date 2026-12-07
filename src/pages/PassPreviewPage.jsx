import { useState } from "react";
import { Check, Info } from "lucide-react";
import PageHeader from "../components/PageHeader";
import BmtcLogo from "../components/BmtcLogo";

function Field({ label, value }) {
  return (
    <div className="mb-3">
      <p className="text-[13px] text-gray-500">{label}</p>
      <p className="text-[15px] text-[#0F2A33]">{value}</p>
    </div>
  );
}

export default function PassPreviewPage({
  pass,
  onBack = () => {},
  onConfirm = () => {},
}) {
  const [agreed, setAgreed] = useState(false);
  if (!pass) return null;

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[#F4F5F5]">
      <PageHeader title="Pass preview" onBack={onBack} />

      <main className="flex-1 space-y-4 px-3.5 pb-4 pt-4">
        {/* Pass summary */}
        <section className="rounded-xl bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <BmtcLogo size={56} />
            <div className="min-w-0">
              <h2 className="text-[17px] font-medium leading-snug text-[#0F2A33]">
                {pass.passTitle}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[#DCFCE7] px-3 py-1 text-sm text-[#15803D]">
                  {pass.category}
                </span>
                <span className="rounded-md bg-[#E5E7EB] px-3 py-1 text-sm text-[#374151]">
                  {pass.serviceType}
                </span>
              </div>
            </div>
          </div>
          <p className="mt-3 text-sm">
            <span className="text-gray-500">Pass ID: </span>
            <span className="ml-2 tracking-wide text-[#0F2A33]">{pass.passNumber}</span>
          </p>
        </section>

        {/* Booking details */}
        <section className="rounded-xl bg-white p-4 shadow-sm">
          <h3 className="mb-2 text-lg font-medium text-[#0F2A33]">Booking Details</h3>

          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Field label="Passenger name" value={pass.passengerName} />
              <Field label="Identification type" value={pass.idType} />
              <Field label="Identification number (Last 4 digits)" value={pass.idNumber} />
            </div>
            <img
              src={pass.selfieUrl}
              alt="Passenger selfie"
              className="h-20 w-20 shrink-0 rounded-full border border-gray-200 object-cover"
            />
          </div>

          <hr className="my-3 border-gray-300" />

          <Field label="Pass valid from" value={pass.validFrom} />
          <Field label="Pass valid till" value={pass.validTill} />
        </section>
      </main>

      {/* Confirmation bar (no payment step) */}
      <div className="sticky bottom-0 bg-white px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 shadow-[0_-4px_14px_rgba(0,0,0,0.06)]">
        <label className="flex cursor-pointer items-start gap-4">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-1 h-[22px] w-[22px] shrink-0 accent-[#06353D]"
          />
          <span className="text-[13px] leading-snug text-[#0F2A33]">
            <span className="block">
              • All the information entered above is accurate and matches my
              official ID.
            </span>
            <span className="mt-1 block">
              • I Understand the{" "}
              <span className="underline">Refund &amp; Cancellation Policy</span>
            </span>
          </span>
        </label>

        <hr className="my-3 border-gray-200" />

        <div className="flex items-center gap-3">
          <div className="shrink-0">
            <p className="flex items-center gap-1.5 text-sm text-gray-500">
              <span className="underline">Pass fare</span>
              <Info size={15} />
            </p>
            <p className="mt-0.5 text-xl text-[#0F2A33]">{pass.fare}</p>
          </div>

          <button
            type="button"
            disabled={!agreed}
            onClick={onConfirm}
            className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl text-lg transition-colors ${
              agreed
                ? "bg-[#06353D] text-white active:opacity-90"
                : "cursor-not-allowed bg-[#E0E0E0] text-[#9E9E9E]"
            }`}
          >
            {agreed && <Check size={18} />}
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}