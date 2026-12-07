import { useEffect, useState } from "react";
import {
  Bike,
  Bus,
  BusFront,
  ChevronDown,
  ChevronRight,
  CloudSun,
  Heart,
  Leaf,
  MapPin,
  Menu,
  QrCode,
  Search,
  Ticket,
  TrainFront,
  TramFront,
  User,
  Wallet,
  X,
} from "lucide-react";
import Mascot from "../components/Mascot";

function getGreeting(ms) {
  const h = new Date(ms).getHours();
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  return "Good Evening";
}

function HomeIcon({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 3 2.5 11.2a.9.9 0 0 0 .6 1.6H5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-7.2h1.9a.9.9 0 0 0 .6-1.6z" />
    </svg>
  );
}

/* ---------- Passes & Tickets ---------- */
function Notches() {
  return (
    <>
      <span className="absolute -left-1 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-white" />
      <span className="absolute -right-1 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-white" />
    </>
  );
}

function PassShortcut({ label, onClick = () => {}, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-2 text-center text-[13.5px] leading-snug text-[#0F2A33]"
    >
      <span className="relative flex h-[38px] w-[57px] items-center justify-center rounded-lg bg-[#BFE8E4]">
        {children}
      </span>
      <span className="px-1">{label}</span>
    </button>
  );
}

/* ---------- Commute options ---------- */
function CommuteItem({ label, badge, children, onClick = () => {} }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-3 text-[13.5px] text-[#0F2A33]"
    >
      <span className="relative flex h-[54px] w-[54px] items-center justify-center rounded-2xl bg-[#F3F4F4]">
        {badge && (
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#F58A07] px-2 py-0.5 text-[11px] leading-tight text-white">
            {badge}
          </span>
        )}
        {children}
      </span>
      <span>{label}</span>
    </button>
  );
}

/* ---------- bottom nav ---------- */
function NavItem({ label, active = false, badge, onClick = () => {}, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className="relative flex flex-1 flex-col items-center gap-1 pb-2 pt-2.5"
    >
      {badge && (
        <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#F58A07] bg-[#FFF1E0] px-2 py-px text-[11px] leading-tight text-[#F58A07]">
          {badge}
        </span>
      )}
      <span className={active ? "text-[#0F2A33]" : "text-slate-400"}>{children}</span>
      <span
        className={`text-[13px] tracking-wide ${
          active ? "font-medium text-[#0F2A33]" : "text-slate-500"
        }`}
      >
        {label}
      </span>
    </button>
  );
}

const NEAR_YOU = [
  { label: "Bus stops near you", kind: "bus" },
  { label: "Metro stations near you", kind: "metro" },
];

function BallotBox() {
  return (
    <svg width="132" height="104" viewBox="0 0 132 104" aria-hidden="true">
      <circle cx="22" cy="30" r="7" fill="#B9E3EE" />
      <circle cx="116" cy="26" r="11" fill="#FFF0B8" />
      <circle cx="18" cy="68" r="10" fill="#C9E9A7" />
      <circle cx="118" cy="72" r="7" fill="#FBD2D8" />
      <ellipse cx="68" cy="96" rx="52" ry="5" fill="#D9F1F0" />
      <rect x="44" y="12" width="40" height="32" rx="3" fill="#fff" stroke="#D6D6D6" />
      <path d="M50 22h8M62 22h16M50 30h8M62 30h16M50 38h8M62 38h16" stroke="#C9C9C9" strokeWidth="2" strokeLinecap="round" />
      <path d="M50 20l2 2 3-4M50 28l2 2 3-4" stroke="#E5484D" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <rect x="22" y="42" width="92" height="9" rx="3" fill="#FFB800" />
      <rect x="26" y="50" width="84" height="40" rx="3" fill="#FFCB1F" />
      <path d="M54 70l10 10 20-20" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function HomePage({
  userName = "Vikas",
  now = Date.now(),
  temperature = "27.3",
  city = "Bengaluru",
  onOpenMenu = () => {},
  onBMTCPass = () => {},
  onBookings = () => {},
  onOutstation = () => {},
}) {
  const [showBusiness, setShowBusiness] = useState(true);
  const [nearIdx, setNearIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setNearIdx((i) => (i + 1) % NEAR_YOU.length), 4000);
    return () => clearInterval(id);
  }, []);

  const near = NEAR_YOU[nearIdx];

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-white">
      {/* ---------- Header (stays fixed; content scrolls beneath the search bar) ---------- */}
      <div className="relative z-10 shrink-0">
        <div className="rounded-b-3xl bg-[#06353D] px-4 pb-[52px] pt-[calc(env(safe-area-inset-top)+1rem)]">
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Open menu"
              onClick={onOpenMenu}
              className="relative -ml-1 p-1 text-white"
            >
              <Menu size={26} />
              <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-[#F0383F]" />
            </button>

            <button
              type="button"
              className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-white"
            >
              <CloudSun size={22} className="text-amber-200" />
              <span className="text-[15px]">{temperature} °C</span>
              <span className="h-4 w-px bg-white/30" />
              <span className="text-[17px]">{city}</span>
              <ChevronDown size={18} />
            </button>
          </div>

          <div className="mt-7 flex items-center justify-between gap-3">
            <h1 className="min-w-0 truncate text-[22px] font-normal text-white">
              {getGreeting(now)} {userName}
            </h1>
            <span className="flex shrink-0 items-center gap-2 rounded-full border-2 border-[#CAED91]/80 bg-[#0B3F3A] px-4 py-1.5 text-white">
              <Leaf size={20} className="text-[#3DB86B]" fill="#3DB86B" />
              <span className="text-xl">0 g</span>
            </span>
          </div>
        </div>

        {/* Overlapping search bar */}
        <div className="absolute inset-x-3.5 -bottom-[22px] flex h-[46px] items-center rounded-xl bg-white pl-4 shadow-md">
          <Search size={22} className="shrink-0 text-slate-500" />
          <input
            type="search"
            aria-label="Search destination"
            placeholder="Search destination here"
            className="min-w-0 flex-1 bg-transparent px-3.5 text-[15px] text-[#0F2A33] outline-none placeholder:text-slate-400"
          />
          <span className="h-7 w-px bg-gray-300" />
          <button
            type="button"
            aria-label="Saved places"
            className="mx-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E5484D] text-white"
          >
            <Heart size={18} fill="currentColor" />
          </button>
        </div>
      </div>

      {/* ---------- Scrollable content ---------- */}
      <main className="min-h-0 flex-1 overflow-y-auto px-3.5 pb-6 pt-[44px]">
        {showBusiness && (
          <section className="flex items-center gap-3 rounded-xl border border-gray-300 bg-white p-3">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#E3F4F1]">
              <Mascot size={42} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[17px] font-semibold text-[#0F2A33]">Business Profile</h2>
              <p className="text-[13px] text-slate-500">Link profile for work use</p>
            </div>
            <button
              type="button"
              onClick={() => {}}
              className="shrink-0 rounded-lg bg-[#17B8C8] px-4 py-2.5 text-[15px] font-medium text-white active:bg-[#129AA7]"
            >
              Link Now
            </button>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setShowBusiness(false)}
              className="shrink-0 text-[#0F2A33]"
            >
              <X size={22} />
            </button>
          </section>
        )}

        {/* Passes & Tickets */}
        <h2 className="mt-6 text-[19px] text-[#0F2A33]">Passes &amp; Tickets</h2>
        <div className="mt-4 grid grid-cols-4 gap-x-1">
          <PassShortcut label="BMTC Pass" onClick={onBMTCPass}>
            <span className="flex items-center gap-1.5 text-[#0F2A33]">
              <User size={18} fill="currentColor" />
              <span className="space-y-1">
                <i className="block h-[2.5px] w-[15px] rounded bg-[#0F2A33]" />
                <i className="block h-[2.5px] w-[10px] rounded bg-[#0F2A33]" />
              </span>
            </span>
          </PassShortcut>

          <PassShortcut label="Metro Ticket">
            <Notches />
            <TrainFront size={22} className="text-[#0F2A33]" />
          </PassShortcut>

          <PassShortcut label="All-in-One Ticket">
            <Notches />
            <span className="flex flex-col items-center text-[#0F2A33]">
              <QrCode size={15} />
              <span className="text-[8px] font-bold leading-none tracking-tight">ALL-IN-ONE</span>
            </span>
          </PassShortcut>
        </div>

        {/* Commute options */}
        <h2 className="mt-7 text-[19px] text-[#0F2A33]">Commute options available</h2>
        <div className="mt-6 grid grid-cols-4 gap-x-1">
          <CommuteItem label="Bus">
            <BusFront size={26} className="text-[#0F2A33]" />
          </CommuteItem>
          <CommuteItem label="Metro">
            <TrainFront size={26} className="text-[#0F2A33]" />
          </CommuteItem>
          <CommuteItem label="Direct Ride" badge="Cash">
            <Bike size={26} className="text-[#0F2A33]" />
          </CommuteItem>
          <CommuteItem label="Airport Rail">
            <TramFront size={26} className="text-[#0F2A33]" />
          </CommuteItem>
        </div>

        <hr className="mt-6 border-gray-300" />

        {/* Travel Outstation */}
        <h2 className="mt-6 text-[19px] text-[#0F2A33]">Travel Outstation</h2>
        <button
          type="button"
          onClick={onOutstation}
          className="mt-3 flex h-[64px] w-full items-center gap-4 overflow-hidden rounded-xl border-[1.5px] border-[#17B8C8] bg-gradient-to-r from-white via-[#EAF8F7] to-[#CDEEF0] pl-3.5 pr-3 text-left"
        >
          <span className="relative flex h-12 w-14 shrink-0 items-end justify-center">
            <span className="absolute bottom-0 left-0 h-3 w-14 rounded-full bg-[#BDEBEA]" />
            <BusFront size={46} strokeWidth={2} fill="#17B8C8" className="relative text-[#0F2A33]" />
          </span>
          <span className="flex-1 text-[18px] font-semibold text-[#0F2A33]">
            Book outstation bus tickets
          </span>
          <ChevronRight size={26} className="shrink-0 text-[#0F2A33]" />
        </button>

        {/* Near you */}
        <div className="relative mt-5 flex h-[92px] items-center overflow-hidden rounded-lg bg-[#ECEEEF] px-3.5">
          <svg className="absolute inset-0 h-full w-full opacity-60" aria-hidden="true">
            <path d="M-10 70 L120 20 L260 60 L400 10" stroke="#DADDDF" strokeWidth="10" fill="none" />
            <path d="M40 100 L90 -10 M200 100 L250 -10" stroke="#E3E5E6" strokeWidth="8" fill="none" />
          </svg>
          <button
            type="button"
            onClick={() => {}}
            className="relative flex h-[56px] w-full items-center gap-3 rounded-xl bg-white pl-3 pr-2.5 text-left shadow-md"
          >
            {near.kind === "bus" ? (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0B6670] text-white">
                <Bus size={19} />
              </span>
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center text-[#E5484D]">
                <MapPin size={28} fill="#FDE3E5" />
              </span>
            )}
            <span className="flex-1 text-[16px] text-[#0F2A33]">{near.label}</span>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#17B8C8] text-white">
              <ChevronRight size={22} />
            </span>
          </button>
        </div>

        {/* Vote */}
        <section className="mt-6 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[17px] leading-snug text-[#0F2A33]">
              Let us know the greatest feature that matters to you the most.
            </p>
            <button
              type="button"
              onClick={() => {}}
              className="mt-3 rounded-lg bg-[#76B82A] px-5 py-2.5 text-[17px] font-medium text-white shadow-md active:opacity-90"
            >
              Vote now
            </button>
          </div>
          <BallotBox />
        </section>
      </main>

      {/* ---------- Bottom navigation ---------- */}
      <nav
        aria-label="Primary"
        className="flex shrink-0 border-t border-gray-100 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgba(0,0,0,0.04)]"
      >
        <NavItem label="Home" active>
          <HomeIcon size={30} />
        </NavItem>
        <NavItem label="Tummoc Money">
          <Wallet size={28} strokeWidth={1.6} />
        </NavItem>
        <NavItem label="Bookings" onClick={onBookings}>
          <Ticket size={28} strokeWidth={1.6} className="-rotate-12" />
        </NavItem>
        <NavItem label="Personal" badge="New">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D8F1EE] text-[#0B6670]">
            <User size={20} fill="currentColor" />
          </span>
        </NavItem>
      </nav>
    </div>
  );
}