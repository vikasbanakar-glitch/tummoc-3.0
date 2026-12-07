import { ArrowLeft, ChevronRight, Ticket } from "lucide-react";
import { isPassExpired } from "../utils/passUtils";

const TABS = [
  { id: "passes", label: "Passes" },
  { id: "trips", label: "Trips/Tickets" },
];

const FILTERS = [
  { id: "active", label: "Active" },
  { id: "expired", label: "Expired" },
];

/* Inline mascot peeking out of a dark hole */
function PeekingMascot() {
  return (
    <svg
      width="240"
      height="110"
      viewBox="0 0 240 110"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Nothing found"
    >
      {/* Hole */}
      <ellipse cx="120" cy="92" rx="118" ry="11" fill="#0b0b0b" />

      {/* Mascot (clipped so it sits inside the hole) */}
      <defs>
        <clipPath id="mascot-clip">
          <rect x="0" y="0" width="240" height="92" />
        </clipPath>
      </defs>
      <g clipPath="url(#mascot-clip)">
        {/* Helmet / head */}
        <path
          d="M64 96 C60 54 74 22 120 22 C166 22 180 54 176 96 Z"
          fill="#6b6f73"
        />
        <path
          d="M72 96 C70 58 82 30 120 30 C158 30 170 58 168 96 Z"
          fill="#3a3d40"
        />

        {/* Goggles on top */}
        <rect x="72" y="14" width="96" height="28" rx="14" fill="#1b1d1f" />
        <ellipse cx="97" cy="28" rx="17" ry="11" fill="#bfeff0" stroke="#1b1d1f" strokeWidth="3" />
        <ellipse cx="143" cy="28" rx="17" ry="11" fill="#bfeff0" stroke="#1b1d1f" strokeWidth="3" />
        <ellipse cx="92" cy="25" rx="6" ry="3" fill="#fff" opacity="0.7" />
        <ellipse cx="138" cy="25" rx="6" ry="3" fill="#fff" opacity="0.7" />

        {/* Face */}
        <rect x="78" y="46" width="84" height="54" rx="22" fill="#7cc243" />
        <rect x="82" y="49" width="76" height="48" rx="19" fill="#1fa5a8" />

        {/* Eyes */}
        <circle cx="103" cy="68" r="13" fill="#fff" stroke="#222" strokeWidth="1.5" />
        <circle cx="137" cy="68" r="13" fill="#fff" stroke="#222" strokeWidth="1.5" />
        <circle cx="105" cy="70" r="6.5" fill="#111" />
        <circle cx="135" cy="70" r="6.5" fill="#111" />
        <circle cx="107" cy="68" r="2" fill="#fff" />
        <circle cx="137" cy="68" r="2" fill="#fff" />

        {/* Mouth */}
        <path d="M112 88 q8 5 16 0" stroke="#0e5f61" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>

      {/* Hole front lip */}
      <path d="M2 92 Q120 112 238 92 Q120 100 2 92 Z" fill="#0b0b0b" />
    </svg>
  );
}

function EmptyState({ subtitle }) {
  return (
    <div className="flex flex-col items-center px-6 pt-12 text-center">
      <PeekingMascot />
      <h2 className="mt-5 text-2xl font-medium text-[#0F2A33]">“ Uh - oh ”</h2>
      <p className="mt-2 text-base text-slate-500">{subtitle}</p>
    </div>
  );
}

function PassCard({ pass, expired, onSelect }) {
  const gradient = expired
    ? "from-[#364247] via-[#475559] to-[#5A6C71]"
    : "from-[#033C42] via-[#035058] to-[#036670]";

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(pass.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(pass.id);
        }
      }}
      className={`mx-3.5 cursor-pointer rounded-2xl bg-gradient-to-r ${gradient} p-4 text-white shadow-sm`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs text-white">
            {pass.serviceType}
          </span>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs text-white">
            {pass.category}
          </span>
        </div>
        <span className="text-xl font-bold">{pass.fare}</span>
      </div>

      {/* Title */}
      <h3 className="mt-2.5 text-[21px] font-normal leading-snug tracking-tight">
        {pass.passTitle}
      </h3>

      {/* Bottom row */}
      <div className="mt-4 flex items-end justify-between">
        <div>
          <p className="text-xs text-white/80">
            {expired ? "Pass expired on" : "Pass valid till"}
          </p>
          <p className="text-sm font-medium">{pass.validTill}</p>
        </div>
        <button
          type="button"
          aria-label={`Open ${pass.passTitle}`}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(pass.id);
          }}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

export default function BookingsPage({
  passes = [],
  now = Date.now(),
  tab = "passes",
  filter = "active",
  onTabChange = () => {},
  onFilterChange = () => {},
  onSelectPass = () => {},
  onBookNew = () => {},
  onBack = () => {},
}) {
  const visible = passes.filter(
    (p) => isPassExpired(p, now) === (filter === "expired")
  );

  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-white pb-[calc(2rem+env(safe-area-inset-bottom))]">
      {/* Header */}
      <header className="flex h-[calc(3.5rem+env(safe-area-inset-top))] items-center gap-4 bg-white px-4 pt-[env(safe-area-inset-top)]">
        <button
          type="button"
          aria-label="Back"
          onClick={onBack}
          className="-ml-1 p-1 text-slate-700"
        >
          <ArrowLeft size={22} />
        </button>
        <h1 className="text-lg font-medium text-[#0F2A33]">Bookings</h1>
      </header>

      {/* Primary tabs */}
      <nav className="grid grid-cols-2" role="tablist" aria-label="Bookings">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(t.id)}
              className={`border-b-2 py-3.5 text-base transition-colors ${
                active
                  ? "border-[#17B2C2] text-[#17B2C2]"
                  : "text-slate-500 border-transparent"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </nav>

      {/* Sub-filter pills */}
      <div className="flex items-center gap-2.5 border-b border-gray-100 px-3.5 py-2.5">
        {FILTERS.map((f) => {
          const selected = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onFilterChange(f.id)}
              className={`rounded-xl px-6 py-2 text-[15px] transition-colors ${
                selected
                  ? "bg-[#E0F7FA] font-medium text-[#0097A7]"
                  : "bg-[#F2F4F5] text-slate-600"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {tab === "passes" ? (
        <div className="pt-4">
          {visible.length > 0 ? (
            <div className="space-y-3">
              {visible.map((p) => (
                <PassCard
                  key={p.id}
                  pass={p}
                  expired={filter === "expired"}
                  onSelect={onSelectPass}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              subtitle={
                filter === "expired"
                  ? "Couldn't find any expired passes"
                  : "Couldn't find any active passes"
              }
            />
          )}

          {/* Divider prompt */}
          <div className="mt-8 flex items-center gap-3 px-2 text-[#0F2A33]">
            <span className="flex-1 border-t-[1.5px] border-gray-300" />
            <span className="text-base">Looking for pass purchase?</span>
            <span className="flex-1 border-t-[1.5px] border-gray-300" />
          </div>

          {/* CTA */}
          <button
            type="button"
            onClick={onBookNew}
            className="mx-3.5 mt-5 flex w-[calc(100%-1.75rem)] items-center justify-center gap-2.5 rounded-xl bg-[#14B8C4] py-2.5 font-medium text-white shadow-md shadow-[#04b3a7]/25 active:opacity-90"
          >
            <Ticket size={22} className="-rotate-12" />
            Book a new pass
          </button>
        </div>
      ) : (
        <EmptyState subtitle="Couldn't find any trips history" />
      )}
    </div>
  );
}