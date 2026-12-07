import { QrCode, Info } from "lucide-react";
import BmtcLogo from "./BmtcLogo";

const badgeStyles = {
  Daily: "bg-[#DCFCE7] text-[#15803D]",
  Weekly: "bg-[#DCFCE7] text-[#15803D]",
  Monthly: "bg-[#DCFCE7] text-[#15803D]",
  Ordinary: "bg-[#E5E7EB] text-[#374151]",
  AC: "bg-[#E5E7EB] text-[#374151]",
};

const statusStyles = {
  expired: { label: "Expired", cls: "bg-[#FEE2E2] text-[#B91C1C]" },
  upcoming: { label: "Upcoming", cls: "bg-[#FEF3C7] text-[#92400E]" },
};

export default function PassHeaderCard({
  title,
  passId,
  tags = [],
  status = "active",
  validFromLabel = "",
  onValidate = () => {},
  onHelp = () => {},
}) {
  const canValidate = status === "active";
  const statusPill = statusStyles[status];

  return (
    <section className="rounded-xl shadow-sm bg-white p-3.5 mx-4 mt-3">
      <div className="flex items-center gap-3">
        <BmtcLogo size={56} />
        <div className="min-w-0">
          <h2 className="font-semibold text-gray-900 text-lg leading-tight">
            {title}
          </h2>
          <div className="flex items-center gap-2 mt-2">
            {tags.map((t) => (
              <span
                key={t}
                className={`px-3 py-1 rounded-md text-sm ${
                  badgeStyles[t] ?? "bg-[#E5E7EB] text-[#374151]"
                }`}
              >
                {t}
              </span>
            ))}
            {statusPill && (
              <span
                className={`px-3 py-1 rounded-md text-sm ${statusPill.cls}`}
              >
                {statusPill.label}
              </span>
            )}
          </div>
        </div>
      </div>

      <hr className="my-4 border-gray-200" />

      <p className="text-sm">
        <span className="text-[#6B7280]">Pass ID: </span>
        <span className="text-gray-900 font-medium tracking-wide">{passId}</span>
      </p>

      <button
        type="button"
        onClick={canValidate ? onValidate : undefined}
        disabled={!canValidate}
        className={`mt-4 w-full transition-colors text-sm font-medium py-2 rounded-lg flex items-center justify-center gap-2 ${
          canValidate
            ? "bg-[#17B2C2] hover:bg-[#139BA9] text-white"
            : "bg-gray-200 text-gray-400 cursor-not-allowed"
        }`}
      >
        <QrCode size={20} />
        <span>Validate Pass</span>
      </button>

      {status === "expired" && (
        <p className="mt-2 text-center text-xs text-[#B91C1C]">
          This pass has expired and can no longer be validated.
        </p>
      )}
      {status === "upcoming" && (
        <p className="mt-2 text-center text-xs text-[#92400E]">
          Valid from {validFromLabel}
        </p>
      )}

      <button
        type="button"
        onClick={onHelp}
        className="mt-3 w-full flex items-center justify-center gap-1.5 text-sm text-[#17B2C2]"
      >
        <Info size={16} />
        <span>How to Validate Your Pass?</span>
      </button>
    </section>
  );
}