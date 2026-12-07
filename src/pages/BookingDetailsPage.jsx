import { useState } from "react";
import { Calendar, Lock } from "lucide-react";
import PageHeader from "../components/PageHeader";
import {
  computeValidity,
  formatDate,
  fromISODate,
  toISODate,
} from "../utils/passUtils";

const GENDERS = ["Male", "Female", "Other"];
const GENDER_SYMBOL = { Male: "♂", Female: "♀", Other: "⚧" };

const fieldBox =
  "flex w-full items-center justify-between gap-2 rounded-lg bg-[#E6F6EA] px-4 py-3 text-base text-[#0F2A33] shadow-sm";

const cleanName = (v) => v.replace(/[^\p{L} .'-]/gu, "").slice(0, 30);

function Label({ children }) {
  return <p className="mb-2 text-[15px] text-[#0F2A33]">{children}</p>;
}

function ErrorText({ show, children }) {
  return show ? <p className="mt-1 text-xs text-[#C62828]">{children}</p> : null;
}

function showNativePicker(e) {
  try {
    e.currentTarget.showPicker?.();
  } catch {
    /* some browsers block showPicker; the native control still works */
  }
}

export default function BookingDetailsPage({
  draft,
  onDraftChange = () => {},
  onBack = () => {},
  onContinue = () => {},
}) {
  const [showErrors, setShowErrors] = useState(false);
  const item = draft.catalogItem;
  if (!item) return null;

  const todayISO = toISODate(new Date());
  const fromDate = fromISODate(draft.validFromISO) ?? new Date();
  // Valid till is always derived from Valid from + the pass duration
  const { validTillAt } = computeValidity(item.category, fromDate);
  const dobDate = fromISODate(draft.dobISO);

  const errors = {
    firstName: !draft.firstName.trim(),
    lastName: !draft.lastName.trim(),
    gender: !draft.gender,
    dob: !draft.dobISO,
  };

  const submit = () => {
    if (Object.values(errors).some(Boolean)) {
      setShowErrors(true);
      return;
    }
    onContinue();
  };

  return (
    <div className="min-h-dvh w-full bg-white pb-8">
      <PageHeader title="Booking Details" onBack={onBack} />

      {/* ---------- Pass details ---------- */}
      <h2 className="px-4 pb-3 pt-5 text-xl text-[#0F2A33]">Pass details</h2>
      <section className="mx-4 rounded-xl border border-gray-100 bg-white p-4 shadow-md">
        <Label>Pass Type</Label>
        <div className={fieldBox}>{item.title}</div>

        <div className="mt-4">
          <Label>Bus service</Label>
          <div className={fieldBox}>{item.serviceType}</div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <Label>Valid from</Label>
            <div className="relative">
              <div className={`${fieldBox} text-[15px]`}>
                <span>{formatDate(fromDate)}</span>
                <Calendar size={18} className="shrink-0 text-gray-500" />
              </div>
              <input
                type="date"
                aria-label="Valid from"
                min={todayISO}
                value={draft.validFromISO}
                onClick={showNativePicker}
                onChange={(e) => {
                  if (e.target.value) onDraftChange({ validFromISO: e.target.value });
                }}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </div>
          </div>

          <div>
            <Label>Valid till</Label>
            <div className={`${fieldBox} text-[15px]`}>
              <span>{formatDate(validTillAt)}</span>
              <Lock size={16} className="shrink-0 text-gray-500" />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Personal information ---------- */}
      <h2 className="px-4 pb-3 pt-6 text-xl text-[#0F2A33]">Personal information</h2>
      <section className="mx-4 rounded-xl border border-gray-100 bg-white p-4 shadow-md">
        <Label>First Name</Label>
        <input
          type="text"
          value={draft.firstName}
          onChange={(e) => onDraftChange({ firstName: cleanName(e.target.value) })}
          autoComplete="given-name"
          className={`${fieldBox} outline-none focus:ring-2 focus:ring-[#17B2C2]/50`}
        />
        <ErrorText show={showErrors && errors.firstName}>
          Please enter your first name
        </ErrorText>

        <div className="mt-4">
          <Label>Last Name</Label>
          <input
            type="text"
            value={draft.lastName}
            onChange={(e) => onDraftChange({ lastName: cleanName(e.target.value) })}
            autoComplete="family-name"
            className={`${fieldBox} outline-none focus:ring-2 focus:ring-[#17B2C2]/50`}
          />
          <ErrorText show={showErrors && errors.lastName}>
            Please enter your last name
          </ErrorText>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <Label>Gender</Label>
            <div className="relative">
              <div className={`${fieldBox} text-[15px]`}>
                <span className={draft.gender ? "" : "text-gray-400"}>
                  {draft.gender || "Select"}
                </span>
                <span className="text-lg leading-none text-gray-700">
                  {GENDER_SYMBOL[draft.gender] ?? "⚥"}
                </span>
              </div>
              <select
                aria-label="Gender"
                value={draft.gender}
                onChange={(e) => onDraftChange({ gender: e.target.value })}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              >
                <option value="" disabled>
                  Select gender
                </option>
                {GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <ErrorText show={showErrors && errors.gender}>Select gender</ErrorText>
          </div>

          <div>
            <Label>Date of Birth</Label>
            <div className="relative">
              <div className={`${fieldBox} text-[15px]`}>
                <span className={dobDate ? "" : "text-gray-400"}>
                  {dobDate ? formatDate(dobDate) : "Select"}
                </span>
                <Calendar size={18} className="shrink-0 text-gray-500" />
              </div>
              <input
                type="date"
                aria-label="Date of birth"
                min="1900-01-01"
                max={todayISO}
                value={draft.dobISO}
                onClick={showNativePicker}
                onChange={(e) => onDraftChange({ dobISO: e.target.value })}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </div>
            <ErrorText show={showErrors && errors.dob}>Select date of birth</ErrorText>
          </div>
        </div>
      </section>

      <button
        type="button"
        onClick={submit}
        className="mx-4 mt-6 w-[calc(100%-2rem)] rounded-md bg-[#06353D] py-4 text-[17px] tracking-[0.15em] text-white shadow-md active:opacity-90"
      >
        Save and Continue
      </button>
    </div>
  );
}