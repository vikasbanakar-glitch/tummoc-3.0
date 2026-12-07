const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = (n) => String(n).padStart(2, "0");

/* ---------------- formatting ---------------- */

// "26 Nov 2026"
export function formatDate(input) {
  const d = new Date(input);
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

// "07:40 PM"
export function formatTime(input) {
  const d = new Date(input);
  const h = d.getHours();
  return `${pad(h % 12 || 12)}:${pad(d.getMinutes())} ${h >= 12 ? "PM" : "AM"}`;
}

// "26 Nov 2026, 07:40 PM"
export function formatDateTime(input) {
  return `${formatDate(input)}, ${formatTime(input)}`;
}

// 1500 -> "₹ 1500.0"
export function formatFare(amount) {
  return `₹ ${Number(amount).toFixed(1)}`;
}

/* ---------------- date helpers ---------------- */

export function toISODate(input = new Date()) {
  const d = new Date(input);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// "2026-11-25" -> local Date at midnight (null if invalid)
export function fromISODate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || "")) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return Number.isNaN(date.getTime()) ? null : date;
}

const startOfDay = (d) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
const endOfDay = (d) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

// Adds months, clamping to the last day of the target month (31 Jan + 1 month = 28 Feb)
function addMonths(d, n) {
  const y = d.getFullYear();
  const m = d.getMonth() + n;
  const lastDay = new Date(y, m + 1, 0).getDate();
  return new Date(y, m, Math.min(d.getDate(), lastDay));
}

/* ---------------- validity ---------------- */
// Daily   : valid through 11:59:59 PM of the "valid from" day
// Weekly  : valid from + 6 days, through 11:59:59 PM
// Monthly : valid from + 1 month - 1 day, through 11:59:59 PM
export function computeValidity(category, fromDate) {
  const start = startOfDay(fromDate);
  let lastDay;
  if (category === "Weekly") lastDay = addDays(start, 6);
  else if (category === "Monthly") lastDay = addDays(addMonths(start, 1), -1);
  else lastDay = start;
  return {
    validFromAt: start.getTime(),
    validTillAt: endOfDay(lastDay).getTime(),
  };
}

export const isPassExpired = (pass, now = Date.now()) => now >= pass.validTillAt;

// "expired" | "upcoming" | "active"
export function getPassStatus(pass, now = Date.now()) {
  if (now >= pass.validTillAt) return "expired";
  if (now < pass.validFromAt) return "upcoming";
  return "active";
}

/* ---------------- pass creation ---------------- */

export const EMPTY_VALIDATION = {
  lastValidated: "—",
  busNumber: "—",
  validatedBy: "—",
};

// "TPASS" + 12 digits (8 timestamp digits + 4 random), unique within `existing`
export function generatePassNumber(existing = []) {
  const taken = new Set(existing);
  let number;
  do {
    const stamp = String(Date.now()).slice(-8);
    const rand = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
    number = `TPASS${stamp}${rand}`;
  } while (taken.has(number));
  return number;
}

// Turns the booking draft into a full pass object (used by preview + confirm)
export function buildPassFromDraft(draft, purchasedAt = new Date()) {
  const item = draft.catalogItem;
  const from = fromISODate(draft.validFromISO) ?? new Date();
  const { validFromAt, validTillAt } = computeValidity(item.category, from);
  const dob = fromISODate(draft.dobISO);

  return {
    id: `pass-${draft.passNumber}`,
    passNumber: draft.passNumber,
    passTitle: item.title,
    category: item.category,
    serviceType: item.serviceType,
    fare: formatFare(item.fare),
    passengerName: `${draft.firstName.trim()} ${draft.lastName.trim()}`.trim(),
    gender: draft.gender,
    dob: dob ? formatDate(dob) : "",
    selfieUrl: draft.selfieUrl,
    idType: draft.idType,
    idNumber: draft.idNumber,
    purchaseDate: formatDateTime(purchasedAt),
    validFrom: formatDateTime(validFromAt),
    validTill: formatDateTime(validTillAt),
    validFromAt,
    validTillAt,
    validationInfo: { ...EMPTY_VALIDATION },
  };
}

// Sample passes: one active monthly pass and one long-expired daily pass
export function buildDefaultPasses() {
  const monthly = computeValidity("Monthly", new Date(2026, 10, 6));
  const daily = computeValidity("Daily", new Date(2024, 5, 6));

  return [
    {
      id: "pass-TPASS694308112",
      passNumber: "TPASS694308112",
      passTitle: "Ordinary Service Monthly Pass",
      category: "Monthly",
      serviceType: "Ordinary",
      fare: "₹ 1500.0",
      passengerName: "Naveen Sampath",
      gender: "Male",
      dob: "",
      selfieUrl: "",
      idType: "Voter ID",
      idNumber: "SHHS",
      purchaseDate: "06 Nov 2026, 07:40 AM",
      validFrom: formatDateTime(monthly.validFromAt),
      validTill: formatDateTime(monthly.validTillAt),
      ...monthly,
      validationInfo: {
        lastValidated: "23 Nov 2026, 08:38 AM",
        busNumber: "BMTC BUS KA57F2522",
        validatedBy: "Self",
      },
    },
    {
      id: "pass-TPASS760006241077303",
      passNumber: "TPASS760006241077303",
      passTitle: "Daily Non-AC Pass",
      category: "Daily",
      serviceType: "Ordinary",
      fare: "₹ 42.63",
      passengerName: "Naveen Sampath",
      gender: "Male",
      dob: "",
      selfieUrl: "",
      idType: "Voter ID",
      idNumber: "SHHS",
      purchaseDate: "06 Jun 2024, 06:30 PM",
      validFrom: formatDateTime(daily.validFromAt),
      validTill: formatDateTime(daily.validTillAt),
      ...daily,
      validationInfo: {
        lastValidated: "06 Jun 2024, 06:35 PM",
        busNumber: "BMTC BUS DL1PC7020",
        validatedBy: "Self",
      },
    },
  ];
}