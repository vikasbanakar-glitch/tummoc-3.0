import { Mail } from "lucide-react";

function Field({ label, value }) {
  return (
    <div className="mb-3 last:mb-0">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-medium text-gray-900">{value}</p>
    </div>
  );
}

function KpiRow({ label, value }) {
  return (
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-base text-gray-900">{value}</p>
    </div>
  );
}

export default function BookingDetailsCard({
  booking,
  validationInfo,
  onGenerateReceipt = () => {},
  children, // QR section renders inside the same white card
}) {
  return (
    <section className="rounded-xl shadow-sm bg-white p-3.5 pb-5 mx-4 mt-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-3">
        Booking Details
      </h3>

      <div className="grid grid-cols-[1fr_auto] gap-x-3">
        {/* Left column */}
        <div>
          <Field label="Passenger name" value={booking.passengerName} />
          <Field label="Identification type" value={booking.idType} />
          <Field
            label="Identification number (Last 4 digits)"
            value={booking.idLast4}
          />
          <Field label="Pass purchase date" value={booking.purchaseDate} />
          <Field label="Pass valid from" value={booking.validFrom} />
          <Field label="Pass valid till" value={booking.validTill} />
        </div>

        {/* Right column */}
        <div className="flex flex-col items-end justify-between">
          <img
            src={booking.avatarUrl}
            alt={booking.passengerName}
            className="w-20 h-20 rounded-full object-cover border border-gray-200"
          />
          <div className="text-right">
            <p className="text-xs text-gray-500 underline">Pass fare</p>
            <p className="text-xl font-bold text-gray-900">{booking.fare}</p>
          </div>
        </div>
      </div>

      {/* Dashed divider + mail receipt button */}
      <div className="mt-4 border-t border-dashed border-gray-300 pt-4 pb-4 border-b flex justify-center">
        <button
          type="button"
          onClick={onGenerateReceipt}
          className="inline-flex items-center gap-2 border border-[#17B2C2] text-[#17B2C2] rounded-md px-4 py-2 text-sm font-medium hover:bg-[#17B2C2]/5 transition-colors"
        >
          <Mail size={16} />
          Generate mail receipt
        </button>
      </div>

      {/* Sage KPI card */}
      <div className="mt-4 rounded-xl bg-[#DCE8D3] px-3.5 py-2 space-y-1.5">
        <KpiRow label="Last Validated" value={validationInfo.lastValidated} />
        <KpiRow label="Bus Number" value={validationInfo.busNumber} />
        <KpiRow label="Validated By" value={validationInfo.validatedBy} />
      </div>

      {/* QR code (passed in from the page) */}
      {children}
    </section>
  );
}