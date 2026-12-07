export const PASS_TABS = [
  { id: "all", label: "All" },
  { id: "Daily", label: "Daily Pass" },
  { id: "Weekly", label: "Weekly Pass" },
  { id: "Monthly", label: "Monthly Pass" },
];

const AIRPORT_NOTE = "This pass cannot be used for Airport Buses";
const FARE_NOTE = "Fare has been updated by BMTC as on 9th Jan 2025";

export const PASS_CATALOG = [
  /* ---------- Daily ---------- */
  { id: "daily-ordinary-day", title: "Ordinary Day Pass", category: "Daily", serviceType: "Ordinary", fare: 100 },
  { id: "daily-vajra-gold", title: "Vajra Gold Day Pass", category: "Daily", serviceType: "AC", fare: 175, note: AIRPORT_NOTE },
  { id: "daily-vajra-vistara", title: "Vajra Vistara Daily Pass", category: "Daily", serviceType: "AC", fare: 225 },
  { id: "daily-ordinary-vistara", title: "Ordinary Vistara Day Pass", category: "Daily", serviceType: "Ordinary", fare: 150 },
  { id: "daily-express-vistara", title: "Express Vistara Day Pass", category: "Daily", serviceType: "Ordinary", fare: 200 },

  /* ---------- Weekly ---------- */
  { id: "weekly-ordinary", title: "Ordinary Weekly Pass", category: "Weekly", serviceType: "Ordinary", fare: 420 },
  { id: "weekly-vajra", title: "Vajra Weekly Pass", category: "Weekly", serviceType: "AC", fare: 875 },
  { id: "weekly-vajra-vistara", title: "Vajra Vistara Weekly Pass", category: "Weekly", serviceType: "AC", fare: 1250 },
  { id: "weekly-ordinary-vistara", title: "Ordinary Vistara Weekly Pass", category: "Weekly", serviceType: "Ordinary", fare: 680 },
  { id: "weekly-express-vistara", title: "Express Vistara Weekly Pass", category: "Weekly", serviceType: "Ordinary", fare: 875 },

  /* ---------- Monthly ---------- */
  { id: "monthly-ordinary-service", title: "Ordinary Service Monthly Pass", category: "Monthly", serviceType: "Ordinary", fare: 1500 },
  { id: "monthly-vajra-gold", title: "Vajra Gold Monthly Pass", category: "Monthly", serviceType: "AC", fare: 2500, note: AIRPORT_NOTE },
  { id: "monthly-vayu-vajra-gold", title: "Vayu Vajra Gold Pass", category: "Monthly", serviceType: "AC", fare: 5000, note: FARE_NOTE },
  { id: "monthly-nice-road", title: "Nice Road Monthly Pass", category: "Monthly", serviceType: "Ordinary", fare: 2800 },
  { id: "monthly-express-limited", title: "Express Monthly Pass (Limited Stop)", category: "Monthly", serviceType: "Ordinary", fare: 1800 },
  { id: "monthly-vajra-vistara", title: "Vajra Vistara Monthly Pass", category: "Monthly", serviceType: "AC", fare: 3400 },
  { id: "monthly-ordinary-vistara", title: "Ordinary Vistara Monthly Pass", category: "Monthly", serviceType: "Ordinary", fare: 1800 },
  { id: "monthly-express-vistara", title: "Express Vistara Monthly Pass", category: "Monthly", serviceType: "Ordinary", fare: 2500 },
];

export const ID_TYPES = [
  "Pan Card",
  "Driving Licence",
  "Voter ID",
  "College ID",
  "Government ID",
  "BMTC ID",
  "Aadhar Card",
];