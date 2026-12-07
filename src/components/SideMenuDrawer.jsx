import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  File,
  FileText,
  Gift,
  Headset,
  Heart,
  Languages,
  MapPin,
  Settings,
  Ticket,
  User,
  Wallet,
} from "lucide-react";

function Silhouette() {
  return (
    <svg viewBox="0 0 54 54" className="h-full w-full" aria-hidden="true">
      <rect width="54" height="54" fill="#EDEDED" />
      <circle cx="27" cy="21" r="10" fill="#A0A0A0" />
      <path d="M5 54 q0 -18 22 -18 q22 0 22 18z" fill="#A0A0A0" />
    </svg>
  );
}

function AvatarWithRing({ url }) {
  return (
    <div className="relative h-16 w-16 shrink-0">
      <svg
        viewBox="0 0 64 64"
        className="absolute inset-0 h-full w-full -rotate-90"
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="30" fill="none" stroke="#F4CFCF" strokeWidth="2.5" />
        <circle
          cx="32"
          cy="32"
          r="30"
          fill="none"
          stroke="#E5484D"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="120 69"
        />
      </svg>
      <div className="absolute inset-[5px] overflow-hidden rounded-full">
        {url ? (
          <img src={url} alt="Profile" className="h-full w-full object-cover" />
        ) : (
          <Silhouette />
        )}
      </div>
    </div>
  );
}

function MenuRow({ icon: Icon, label, dot = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-4 px-4 py-3 text-left"
    >
      <Icon size={26} strokeWidth={1.7} className="shrink-0 text-[#0F2A33]" />
      <span className="flex-1 text-[17px] text-[#0F2A33]">{label}</span>
      {dot && <span className="mr-1 h-2 w-2 rounded-full bg-[#F0383F]" />}
    </button>
  );
}

export default function SideMenuDrawer({
  profile,
  onClose = () => {},
  onOpenProfile = () => {},
  onBMTCPass = () => {},
}) {
  const [visible, setVisible] = useState(false);
  const [personalOpen, setPersonalOpen] = useState(false);
  const timer = useRef(null);

  const fullName = `${profile.firstName} ${profile.lastName}`.trim();

  // slide in
  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Slide out, then close and (optionally) run an action such as navigating
  const closeThen = (action) => {
    setVisible(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      onClose();
      action?.();
    }, 220);
  };

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && closeThen();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className="fixed inset-x-0 top-0 z-50 flex h-dvh justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
    >
      <div className="relative h-full w-full max-w-[380px] overflow-hidden">
        {/* Backdrop */}
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => closeThen()}
          className={`absolute inset-0 bg-black/55 transition-opacity duration-200 ${
            visible ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Panel */}
        <aside
          className={`absolute left-0 top-0 flex h-full w-[68%] flex-col overflow-y-auto bg-white pt-[env(safe-area-inset-top)] shadow-xl transition-transform duration-200 ease-out ${
            visible ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Profile header: the whole block opens Edit Profile */}
          <button
            type="button"
            onClick={() => closeThen(onOpenProfile)}
            aria-label="Edit profile"
            className="block w-full border-b border-gray-200 px-3.5 pb-4 pt-5 text-left"
          >
            <AvatarWithRing url={profile.avatarUrl} />
            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-xl font-medium text-[#0F2A33]">{fullName}</p>
                <p className="mt-0.5 text-[16px] text-slate-500">{profile.phone}</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DDF3F2] text-[#0F2A33]">
                <ChevronRight size={20} />
              </span>
            </div>
          </button>

          {/* Personal Profile */}
          <div className="mx-3.5 border-b border-gray-200 py-3">
            <button
              type="button"
              aria-expanded={personalOpen}
              onClick={() => setPersonalOpen((o) => !o)}
              className="flex w-full items-center gap-3 px-1 py-2 text-left"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E4F8F6] text-[#17A2B2]">
                <User size={20} fill="currentColor" />
              </span>
              <span className="text-[18px] text-[#0F2A33]">Personal Profile</span>
              <span className="rounded-full bg-[#F58A07] px-2 py-0.5 text-[12px] text-white">
                New
              </span>
              <ChevronDown
                size={22}
                className={`ml-auto shrink-0 text-[#0F2A33] transition-transform ${
                  personalOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {personalOpen && (
              <button
                type="button"
                onClick={() => closeThen(onOpenProfile)}
                className="ml-[52px] py-2 text-[16px] text-[#0B6670]"
              >
                Edit Profile
              </button>
            )}
          </div>

          {/* Menu rows */}
          <nav className="mt-3 flex-1">
            <MenuRow icon={Ticket} label="BMTC Pass" onClick={() => closeThen(onBMTCPass)} />
            <MenuRow icon={Headset} label="Help & Support" onClick={() => closeThen()} />
            <MenuRow icon={Languages} label="Change Language" dot onClick={() => closeThen()} />
            <MenuRow icon={Heart} label="Saved Places" onClick={() => closeThen()} />
            <MenuRow icon={MapPin} label="Switch City" onClick={() => closeThen()} />
            <MenuRow icon={Wallet} label="Tummoc Money" onClick={() => closeThen()} />
            <MenuRow icon={BookOpen} label="Tummoc Blogs" onClick={() => closeThen()} />
            <MenuRow icon={Gift} label="Referrals" onClick={() => closeThen()} />
            <MenuRow icon={File} label="Privacy Policy" onClick={() => closeThen()} />
            <MenuRow icon={FileText} label="Terms of Usage" onClick={() => closeThen()} />
            <MenuRow icon={Settings} label="Account Settings" onClick={() => closeThen()} />
          </nav>

          {/* Footer */}
          <div className="pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 text-center">
            <p className="text-[14px] text-slate-500">v3.6.9</p>
            <div className="mt-3 flex justify-center gap-3">
              {["f", "X", "in", "◎"].map((s) => (
                <span
                  key={s}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F2A33] text-sm font-semibold text-white"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}