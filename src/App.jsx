import { useEffect, useMemo, useState } from "react";
import HomePage from "./pages/HomePage";
import EditProfilePage from "./pages/EditProfilePage";
import BookingsPage from "./pages/BookingsPage";
import SelectPassCategoryPage from "./pages/SelectPassCategoryPage";
import BookingDetailsPage from "./pages/BookingDetailsPage";
import PassengerVerificationPage from "./pages/PassengerVerificationPage";
import PassPreviewPage from "./pages/PassPreviewPage";
import YourBusPassPage from "./pages/YourBusPassPage";
import ValidatePassPage from "./pages/ValidatePassPage";
import SideMenuDrawer from "./components/SideMenuDrawer";
import VerificationSuccessModal from "./components/VerificationSuccessModal";
import {
  buildDefaultPasses,
  buildPassFromDraft,
  generatePassNumber,
  toISODate,
} from "./utils/passUtils";
import {
  createPassApi,
  fetchPasses,
  fetchProfile,
  saveProfileApi,
  validatePassApi,
} from "./services/api";

const DEFAULT_PROFILE = {
  firstName: "Vikas",
  lastName: "B",
  email: "vikasbanakar31@gmail.com",
  phone: "9591680150",
  gender: "Male",
  dobISO: "2002-10-25",
  linkBusiness: false,
  avatarUrl: "",
};

// "23 Nov 2026, 08:38 AM"
function formatDateTime(date = new Date()) {
  const d = date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const t = date
    .toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .replace(/\u202f/g, " ");
  return `${d}, ${t}`;
}

const emptyDraft = () => ({
  catalogItem: null,
  validFromISO: toISODate(new Date()),
  firstName: "",
  lastName: "",
  gender: "",
  dobISO: "",
  selfieUrl: "",
  idType: "",
  idNumber: "",
  passNumber: "",
});

export default function App() {
  // "home" | "editProfile" | "bookings" | "selectCategory" | "bookingDetails"
  // | "passengerVerification" | "passPreview" | "pass" | "validate"
  const [screen, setScreen] = useState("home");

  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState("");

  const [passes, setPasses] = useState(() => buildDefaultPasses());
  const [selectedPassId, setSelectedPassId] = useState(null);
  const [now, setNow] = useState(() => Date.now());

  const [bookingsTab, setBookingsTab] = useState("passes");
  const [bookingsFilter, setBookingsFilter] = useState("active");
  const [catalogTab, setCatalogTab] = useState("all");
  // Where the back arrow on "Select pass category" returns to
  const [categoryReturn, setCategoryReturn] = useState("home");

  const [draft, setDraft] = useState(emptyDraft);
  // Set when a scan / 4-digit entry succeeds; cleared when the user taps Okay
  const [pendingVerification, setPendingVerification] = useState(null);

  /* ---------- load profile & passes from backend on startup ---------- */
  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      try {
        const [remoteProfile, remotePasses] = await Promise.all([
          fetchProfile(),
          fetchPasses(),
        ]);
        if (!active) return;
        if (remoteProfile) {
          setProfile((prev) => ({ ...prev, ...remoteProfile }));
        }
        if (Array.isArray(remotePasses)) {
          setPasses(remotePasses);
        }
      } catch {
        // Keep default profile / initial passes when offline or unreachable
      }
    }

    loadInitialData();
    return () => {
      active = false;
    };
  }, []);

  /* ---------- live clock: drives automatic expiry ---------- */
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 10000);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", tick);
    };
  }, []);

  // Also wake up right when the next pass expires
  useEffect(() => {
    const upcoming = passes.map((p) => p.validTillAt).filter((t) => t > now);
    if (upcoming.length === 0) return;
    const delay = Math.min(...upcoming) - now + 50;
    if (delay > 2147483647) return;
    const id = setTimeout(() => setNow(Date.now()), delay);
    return () => clearTimeout(id);
  }, [passes, now]);

  // Refresh clock and reset scroll position on every screen change
  useEffect(() => {
    setNow(Date.now());
    window.scrollTo(0, 0);
  }, [screen]);

  // Auto-hide the toast
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(id);
  }, [toast]);

  const selectedPass = passes.find((p) => p.id === selectedPassId) ?? null;

  const previewPass = useMemo(
    () =>
      screen === "passPreview" && draft.catalogItem
        ? buildPassFromDraft(draft)
        : null,
    [screen, draft]
  );

  /* ---------- bookings / navigation ---------- */
  const goHome = () => setScreen("home");
  const goBookings = () => setScreen("bookings");

  const openPass = (id) => {
    setSelectedPassId(id);
    setScreen("pass");
  };

  // `from` = the screen the category page's back arrow should return to
  const openCatalog = (from = "home") => {
    setDraft(emptyDraft());
    setCategoryReturn(from);
    setScreen("selectCategory");
  };

  const goToBooked = () => {
    setBookingsTab("passes");
    setBookingsFilter("active");
    setScreen("bookings");
  };

  const handleProfileSubmit = async (next) => {
    setProfile(next);
    setToast("Profile updated");
    setScreen("home");

    try {
      const saved = await saveProfileApi(next);
      if (saved) {
        setProfile((prev) => ({ ...prev, ...saved }));
      }
    } catch {
      setToast("Saved locally (offline)");
    }
  };

  /* ---------- booking flow ---------- */
  const patchDraft = (patch) => setDraft((prev) => ({ ...prev, ...patch }));

  const handleBookPass = (item) => {
    setDraft((prev) => ({ ...prev, catalogItem: item, passNumber: "" }));
    setScreen("bookingDetails");
  };

  const handleVerificationContinue = () => {
    const passNumber =
      draft.passNumber || generatePassNumber(passes.map((p) => p.passNumber));
    setDraft((prev) => ({ ...prev, passNumber }));
    setScreen("passPreview");
  };

  // Confirm (no payment step): save the pass and open it
  const handleConfirm = async () => {
    if (!draft.catalogItem || !draft.passNumber) return;
    const pass = buildPassFromDraft(draft, new Date());

    setPasses((prev) =>
      prev.some((p) => p.id === pass.id) ? prev : [pass, ...prev]
    );
    setSelectedPassId(pass.id);
    setDraft(emptyDraft());
    setBookingsTab("passes");
    setBookingsFilter("active");
    setScreen("pass");

    try {
      const savedPass = await createPassApi(pass);
      if (savedPass?.id) {
        setPasses((prev) =>
          prev.map((p) => (p.id === savedPass.id ? savedPass : p))
        );
      }
    } catch {
      setToast("Saved locally (offline)");
    }
  };

  /* ---------- validation flow ---------- */
  // Scan / 4-digit entry succeeded: leave camera and show modal on the pass page
  const handleVerified = (busNumber) => {
    const at = Date.now();
    if (!selectedPass || at >= selectedPass.validTillAt) {
      setScreen("pass");
      return;
    }
    setPendingVerification({ busNumber, at, passId: selectedPass.id });
    setScreen("pass");
  };

  // Okay: update only the pass that was validated
  const handleModalOk = async () => {
    if (!pendingVerification) return;
    const { passId, busNumber, at } = pendingVerification;
    setPendingVerification(null);

    setPasses((prev) =>
      prev.map((p) =>
        p.id === passId
          ? {
              ...p,
              validationInfo: {
                lastValidated: formatDateTime(new Date(at)),
                busNumber: `BMTC BUS ${busNumber}`,
                validatedBy: "Self",
              },
            }
          : p
      )
    );

    try {
      const updatedPass = await validatePassApi(passId, busNumber);
      if (updatedPass?.id) {
        setPasses((prev) =>
          prev.map((p) => (p.id === updatedPass.id ? updatedPass : p))
        );
      }
    } catch {
      setToast("Saved locally (offline)");
    }
  };

  return (
    <div className="bg-gray-200 min-h-dvh w-full overflow-x-hidden">
      <div className="w-full max-w-[380px] min-h-dvh mx-auto bg-[#E3E8EC] overflow-x-hidden shadow-lg">
        {screen === "home" && (
          <HomePage
            userName={profile.firstName}
            now={now}
            onOpenMenu={() => setDrawerOpen(true)}
            onBMTCPass={() => openCatalog("home")}
            onBookings={goBookings}
            onOutstation={goBookings}
          />
        )}

        {screen === "editProfile" && (
          <EditProfilePage
            profile={profile}
            onBack={goHome}
            onSubmit={handleProfileSubmit}
          />
        )}

        {screen === "bookings" && (
          <BookingsPage
            passes={passes}
            now={now}
            tab={bookingsTab}
            filter={bookingsFilter}
            onTabChange={setBookingsTab}
            onFilterChange={setBookingsFilter}
            onSelectPass={openPass}
            onBookNew={() => openCatalog("bookings")}
            onBack={goHome}
          />
        )}

        {screen === "selectCategory" && (
          <SelectPassCategoryPage
            tab={catalogTab}
            onTabChange={setCatalogTab}
            onBack={() => setScreen(categoryReturn)}
            onBook={handleBookPass}
            onGoToBooked={goToBooked}
          />
        )}

        {screen === "bookingDetails" && (
          <BookingDetailsPage
            draft={draft}
            onDraftChange={patchDraft}
            onBack={() => setScreen("selectCategory")}
            onContinue={() => setScreen("passengerVerification")}
          />
        )}

        {screen === "passengerVerification" && (
          <PassengerVerificationPage
            draft={draft}
            onDraftChange={patchDraft}
            onBack={() => setScreen("bookingDetails")}
            onContinue={handleVerificationContinue}
          />
        )}

        {screen === "passPreview" && previewPass && (
          <PassPreviewPage
            pass={previewPass}
            onBack={() => setScreen("passengerVerification")}
            onConfirm={handleConfirm}
          />
        )}

        {screen === "pass" && selectedPass && (
          <YourBusPassPage
            pass={selectedPass}
            now={now}
            onBack={() => setScreen("bookings")}
            onValidate={() => setScreen("validate")}
          />
        )}

        {screen === "validate" && (
          <ValidatePassPage
            onBack={() => setScreen("pass")}
            onVerified={handleVerified}
          />
        )}
      </div>

      {/* Side menu (opens from the Home header) */}
      {screen === "home" && drawerOpen && (
        <SideMenuDrawer
          profile={profile}
          onClose={() => setDrawerOpen(false)}
          onOpenProfile={() => setScreen("editProfile")}
          onBMTCPass={() => openCatalog("home")}
        />
      )}

      {/* Success modal sits on top of YourBusPassPage, never over the scanner */}
      {screen === "pass" &&
        selectedPass &&
        pendingVerification?.passId === selectedPass.id && (
          <VerificationSuccessModal
            passNumber={selectedPass.passNumber}
            passType={selectedPass.category.toLowerCase()}
            validTill={selectedPass.validTill}
            fare={selectedPass.fare}
            onOk={handleModalOk}
          />
        )}

      {/* Simple toast */}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex justify-center px-4">
          <div className="rounded-full bg-[#06353D] px-4 py-2 text-sm text-white shadow-lg">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}