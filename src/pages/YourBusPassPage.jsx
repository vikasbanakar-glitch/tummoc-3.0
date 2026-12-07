import { ArrowLeft } from "lucide-react";
import PassHeaderCard from "../components/PassHeaderCard";
import BookingDetailsCard from "../components/BookingDetailsCard";
import AnimatedPassQr from "../components/AnimatedPassQr";
import TermsAccordion from "../components/TermsAccordion";
import { getPassStatus } from "../utils/passUtils";

const TERMS = [
  "This pass is valid only for the date and period printed on it.",
  "The pass is non-transferable and must be used only by the named passenger.",
  "Carry the valid ID mentioned on the pass while travelling; it may be checked by the conductor or an inspector.",
  "Validate the pass at the start of every journey using the QR code.",
  "A Non-AC pass is not valid on AC or special service buses.",
  "Lost, expired or misused passes are not eligible for a refund.",
];

const FALLBACK_AVATAR = "https://placehold.co/160x160/1f2937/ffffff?text=NS";

export default function YourBusPassPage({
  pass,
  now = Date.now(),
  onBack = () => {},
  onValidate = () => {},
}) {
  if (!pass) return null;

  const status = getPassStatus(pass, now);

  const booking = {
    passengerName: pass.passengerName,
    idType: pass.idType,
    idLast4: pass.idNumber,
    purchaseDate: pass.purchaseDate,
    validFrom: pass.validFrom,
    validTill: pass.validTill,
    fare: pass.fare,
    avatarUrl: pass.selfieUrl || FALLBACK_AVATAR,
  };

  const handleValidateClick = () => {
    if (status !== "active") return;
    onValidate({
      passNumber: pass.passNumber,
      passType: pass.category?.toLowerCase() ?? "daily",
      validTill: pass.validTill,
      fare: pass.fare,
    });
  };

  return (
    <div className="min-h-dvh w-full overflow-x-hidden pb-[calc(2rem+env(safe-area-inset-bottom))]">
      {/* Sticky top bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-[#06353D] px-4 pt-[env(safe-area-inset-top)] h-[calc(3.5rem+env(safe-area-inset-top))]">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            aria-label="Back to Bookings"
            onClick={onBack}
            className="text-white p-1 -ml-1"
          >
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-white text-base font-medium truncate">
            Your Bus Pass
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {}}
          className="text-[#22B8CF] text-sm font-medium shrink-0"
        >
          Support
        </button>
      </header>

      <PassHeaderCard
        title={pass.passTitle}
        passId={pass.passNumber}
        tags={[pass.category, pass.serviceType]}
        status={status}
        validFromLabel={pass.validFrom}
        onValidate={handleValidateClick}
        onHelp={() => {}}
      />

      <BookingDetailsCard
        booking={booking}
        validationInfo={pass.validationInfo}
        onGenerateReceipt={() => {}}
      >
        <div
          className={
            status === "expired"
              ? "pointer-events-none select-none opacity-40 grayscale"
              : ""
          }
        >
          <AnimatedPassQr />
        </div>
      </BookingDetailsCard>

      <TermsAccordion terms={TERMS} />
    </div>
  );
}