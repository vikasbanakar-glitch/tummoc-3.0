import { useEffect, useRef } from "react";
import { Flag, Info, Ticket } from "lucide-react";
import PageHeader from "../components/PageHeader";
import BmtcLogo from "../components/BmtcLogo";
import { PASS_CATALOG, PASS_TABS } from "../data/passCatalog";
import { formatFare } from "../utils/passUtils";

function PassCard({ item, onBook }) {
  return (
    <article className="overflow-hidden rounded-xl bg-white shadow-md">
      <div className="p-4 pb-3.5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-[17px] leading-snug text-[#0F2A33]">{item.title}</h2>
          <button
            type="button"
            aria-label={`About ${item.title}`}
            onClick={() => {}}
            className="shrink-0 text-[#0F2A33]"
          >
            <Info size={19} />
          </button>
        </div>

        <span className="mt-2.5 inline-block rounded-lg bg-[#DDEBC2] px-3 py-1 text-[15px] font-medium text-[#4F7F12]">
          {item.serviceType}
        </span>

        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <span className="text-[27px] leading-none text-[#3B4A50]">
              {formatFare(item.fare)}
            </span>
            <span className="text-[13px] text-slate-500">Total Fare</span>
          </div>
          <button
            type="button"
            onClick={() => onBook(item)}
            className="rounded-md bg-[#17B8C8] px-6 py-3 text-base font-medium tracking-wider text-white shadow-md hover:bg-[#14A8B6] active:bg-[#129AA7]"
          >
            Book Pass
          </button>
        </div>
      </div>

      {item.note && (
        <p className="bg-[#E8EEFB] px-4 py-3 text-[15px] text-[#2F5DB8]">
          {item.note}
        </p>
      )}
    </article>
  );
}

export default function SelectPassCategoryPage({
  tab = "all",
  onTabChange = () => {},
  onBack = () => {},
  onBook = () => {},
  onGoToBooked = () => {},
}) {
  const mainRef = useRef(null);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [tab]);

  const items =
    tab === "all" ? PASS_CATALOG : PASS_CATALOG.filter((p) => p.category === tab);

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#F3F4F4]">
      <PageHeader title="Select pass category" onBack={onBack} />

      {/* Category tabs */}
      <nav
        role="tablist"
        aria-label="Pass categories"
        className="flex shrink-0 items-center justify-between bg-white px-2.5"
      >
        {PASS_TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(t.id)}
              className={`whitespace-nowrap border-b-[3px] px-2.5 py-3 text-[13px] transition-colors ${
                active
                  ? "border-[#CAED91] font-medium text-[#0F2A33]"
                  : "border-transparent text-slate-400"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </nav>

      {/* Pass list + footer */}
      <main ref={mainRef} className="min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-3">
        <div className="space-y-3">
          {items.map((item) => (
            <PassCard key={item.id} item={item} onBook={onBook} />
          ))}
        </div>

        <div className="mt-6 flex items-center gap-3 text-[#0F2A33]">
          <span className="flex-1 border-t border-gray-300" />
          <span className="text-base">Booked a pass already?</span>
          <span className="flex-1 border-t border-gray-300" />
        </div>

        <button
          type="button"
          onClick={onGoToBooked}
          className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#06353D] py-4 text-base font-medium text-white shadow-md active:opacity-90"
        >
          <Ticket size={22} className="-rotate-12" />
          Go to booked passes
        </button>

        <div className="mt-6 flex items-center justify-center gap-3 text-[15px] text-[#0F2A33]">
          Powered by BMTC
          <BmtcLogo size={34} />
        </div>
      </main>

      {/* Help bar */}
      <button
        type="button"
        onClick={() => {}}
        className="flex shrink-0 items-center gap-4 border-t border-gray-100 bg-white px-5 py-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] text-left"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F5C842] text-[#0F2A33]">
          <Flag size={20} />
        </span>
        <span>
          <span className="block text-base font-medium text-[#0F2A33]">
            Help other travellers
          </span>
          <span className="block text-[14px] text-slate-500">
            Report an issue or suggest an improvement
          </span>
        </span>
      </button>
    </div>
  );
}