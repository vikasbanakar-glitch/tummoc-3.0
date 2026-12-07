import { useRef, useState } from "react";
import { ArrowLeft, Check, Info, Pencil } from "lucide-react";
import { formatDate, fromISODate, toISODate } from "../utils/passUtils";

const GENDERS = [
  { id: "Male", symbol: "♂" },
  { id: "Female", symbol: "♀" },
  { id: "Other", symbol: "⚥" },
];

const input =
  "w-full rounded-lg bg-[#F4F4F4] px-4 py-3.5 text-[17px] text-[#0F2A33] outline-none focus:ring-2 focus:ring-[#17B8C8]/50";

function Label({ children }) {
  return <p className="mb-2 text-base text-[#0F2A33]">{children}</p>;
}

function ErrorText({ show, children }) {
  return show ? <p className="mt-1 text-xs text-[#C62828]">{children}</p> : null;
}

const cleanName = (v) => v.replace(/[^\p{L} .'-]/gu, "").slice(0, 30);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function IndiaFlag() {
  return (
    <svg viewBox="0 0 30 20" className="h-5 w-[30px] rounded-[2px]" aria-hidden="true">
      <rect width="30" height="7" fill="#FF9933" />
      <rect y="7" width="30" height="6" fill="#fff" />
      <rect y="13" width="30" height="7" fill="#138808" />
      <circle cx="15" cy="10" r="2.4" fill="none" stroke="#000080" strokeWidth=".6" />
    </svg>
  );
}

function showNativePicker(e) {
  try {
    e.currentTarget.showPicker?.();
  } catch {
    /* ignore; the native control still works */
  }
}

export default function EditProfilePage({
  profile,
  onBack = () => {},
  onSubmit = () => {},
}) {
  const fileRef = useRef(null);
  const [form, setForm] = useState({ ...profile });
  const [showErrors, setShowErrors] = useState(false);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const dob = fromISODate(form.dobISO);

  const errors = {
    firstName: !form.firstName.trim(),
    lastName: !form.lastName.trim(),
    email: form.email.trim() !== "" && !EMAIL_RE.test(form.email.trim()),
  };

  const submit = () => {
    setShowErrors(true);
    if (Object.values(errors).some(Boolean)) return;
    onSubmit({
      ...form,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
    });
  };

  const pickAvatar = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) set({ avatarUrl: URL.createObjectURL(file) });
  };

  return (
    <div className="flex min-h-dvh w-full flex-col bg-white">
      {/* Top bar */}
      <header className="flex h-[calc(3.5rem+env(safe-area-inset-top))] shrink-0 items-center gap-4 px-4 pt-[env(safe-area-inset-top)]">
        <button
          type="button"
          aria-label="Back"
          onClick={onBack}
          className="-ml-1 p-1 text-[#0F2A33]"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-semibold text-[#0F2A33]">Edit Profile</h1>
      </header>

      <main className="flex-1 px-3.5 pb-6 pt-3">
        {/* Avatar */}
        <div className="relative mx-auto h-[80px] w-[80px]">
          <div className="h-full w-full overflow-hidden rounded-full bg-[#EDEDED]">
            {form.avatarUrl ? (
              <img src={form.avatarUrl} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <svg viewBox="0 0 54 54" className="h-full w-full" aria-hidden="true">
                <rect width="54" height="54" fill="#EDEDED" />
                <circle cx="27" cy="21" r="10" fill="#A0A0A0" />
                <path d="M5 54 q0 -18 22 -18 q22 0 22 18z" fill="#A0A0A0" />
              </svg>
            )}
          </div>
          <button
            type="button"
            aria-label="Change photo"
            onClick={() => fileRef.current?.click()}
            className="absolute -bottom-0.5 -right-1 flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#76B82A] text-white ring-2 ring-white"
          >
            <Pencil size={13} />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={pickAvatar}
          />
        </div>

        {/* Names */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div>
            <Label>First Name</Label>
            <input
              type="text"
              value={form.firstName}
              autoComplete="given-name"
              onChange={(e) => set({ firstName: cleanName(e.target.value) })}
              className={input}
            />
            <ErrorText show={showErrors && errors.firstName}>Enter first name</ErrorText>
          </div>
          <div>
            <Label>Last Name</Label>
            <input
              type="text"
              value={form.lastName}
              autoComplete="family-name"
              onChange={(e) => set({ lastName: cleanName(e.target.value) })}
              className={input}
            />
            <ErrorText show={showErrors && errors.lastName}>Enter last name</ErrorText>
          </div>
        </div>
        <p className="mt-3 flex items-center gap-2 px-1 text-[15px] italic text-slate-500">
          <Info size={18} className="shrink-0" />
          Please provide your official name
        </p>

        {/* Email */}
        <div className="mt-7">
          <Label>Personal Email ID</Label>
          <input
            type="email"
            value={form.email}
            autoComplete="email"
            onChange={(e) => set({ email: e.target.value })}
            className={input}
          />
          <ErrorText show={showErrors && errors.email}>Enter a valid email address</ErrorText>
        </div>

        {/* Phone */}
        <div className="mt-7">
          <Label>Phone Number</Label>
          <div className="grid grid-cols-[auto_1fr] gap-2.5">
            <div className="flex items-center gap-3 rounded-lg bg-[#F4F4F4] px-4 py-3.5 text-[17px] text-[#0F2A33]">
              <IndiaFlag />
              91
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-[#F4F4F4] px-4 py-3.5">
              <span className="text-[17px] text-[#0F2A33]">{form.phone}</span>
              <span className="flex items-center gap-1 text-[13px] text-[#2E9E5B]">
                <Check size={14} strokeWidth={3} />
                Verified
              </span>
            </div>
          </div>
        </div>

        {/* Gender */}
        <div className="mt-7">
          <Label>Gender</Label>
          <div className="flex gap-3" role="radiogroup" aria-label="Gender">
            {GENDERS.map((g) => {
              const active = form.gender === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => set({ gender: g.id })}
                  className={`flex flex-1 items-center justify-between rounded-lg px-4 py-3.5 text-[17px] transition-colors ${
                    active ? "bg-[#76B82A] text-white" : "bg-[#F4F4F4] text-gray-400"
                  }`}
                >
                  {g.id}
                  <span className="text-base leading-none">{g.symbol}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* DOB */}
        <div className="mt-7">
          <Label>
            Date of Birth <span className="text-sm text-slate-500">(optional)</span>
          </Label>
          <div className="relative">
            <div className={`${input} ${dob ? "" : "text-gray-400"}`}>
              {dob ? formatDate(dob) : "Select date"}
            </div>
            <input
              type="date"
              aria-label="Date of birth"
              min="1900-01-01"
              max={toISODate(new Date())}
              value={form.dobISO}
              onClick={showNativePicker}
              onChange={(e) => set({ dobISO: e.target.value })}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>
        </div>

        {/* Business */}
        <div className="mt-8 flex items-center gap-4">
          <span className="text-sm uppercase tracking-wider text-slate-500">For Business</span>
          <span className="flex-1 border-t border-slate-600" />
        </div>
        <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4">
          <input
            type="checkbox"
            checked={form.linkBusiness}
            onChange={(e) => set({ linkBusiness: e.target.checked })}
            className="h-6 w-6 shrink-0 accent-[#17B8C8]"
          />
          <span className="text-[17px] text-[#0F2A33]">Link Business Profile</span>
          <Info size={20} className="text-[#0F2A33]" />
        </label>
      </main>

      {/* Submit */}
      <div className="sticky bottom-0 bg-white px-3.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-4px_14px_rgba(0,0,0,0.05)]">
        <button
          type="button"
          onClick={submit}
          className="w-full rounded-xl bg-[#17B8C8] py-4 text-[19px] font-medium text-white shadow-md active:bg-[#129AA7]"
        >
          Submit
        </button>
      </div>
    </div>
  );
}