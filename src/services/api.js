import { EMPTY_VALIDATION } from "../utils/passUtils";

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:4000").replace(/\/+$/, "");
const REQUEST_TIMEOUT_MS = 15000;

/* ---------------- user identity ---------------- */
const USER_ID_KEY = "bmtc_user_id";
// Constant fallback, so reinstalling the APK keeps pointing at the same server-side data.
// For real multi-user use, call setUserId() with a stable id after login (e.g. verified phone).
const DEFAULT_USER_ID = "demo-user";

export function getUserId() {
  try {
    return localStorage.getItem(USER_ID_KEY) || DEFAULT_USER_ID;
  } catch {
    return DEFAULT_USER_ID;
  }
}

export function setUserId(id) {
  try {
    localStorage.setItem(USER_ID_KEY, id);
  } catch {
    /* storage unavailable: the default id is used */
  }
}

/* ---------------- errors + fetch wrapper ---------------- */
export class ApiError extends Error {
  constructor(message, { status = 0, code = "UNKNOWN" } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code; // e.g. PASS_EXPIRED, PASS_NOT_FOUND, NETWORK, TIMEOUT
  }
}

async function request(path, { method = "GET", body } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        "x-user-id": getUserId(),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new ApiError("The server took too long to respond. Please try again.", {
        code: "TIMEOUT",
      });
    }
    throw new ApiError("Cannot reach the server. Check your connection and try again.", {
      code: "NETWORK",
    });
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty or non-JSON body */
  }

  if (!res.ok) {
    throw new ApiError(data?.error || `Request failed (${res.status})`, {
      status: res.status,
      code: data?.code || "HTTP_ERROR",
    });
  }
  return data;
}

/* ---------------- image handling ---------------- */
// blob: URLs (from URL.createObjectURL) vanish on refresh, so convert them into a
// small base64 JPEG before saving. Phone photos are also shrunk to fit the server limit.
async function toPersistentImage(url, maxSide = 512) {
  if (!url || !url.startsWith("blob:")) return url || "";
  try {
    const blob = await (await fetch(url)).blob();
    const bitmap = await createImageBitmap(blob, { imageOrientation: "from-image" });
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    return canvas.toDataURL("image/jpeg", 0.85);
  } catch {
    throw new ApiError("Could not read the selected image. Please choose another photo.", {
      code: "IMAGE",
    });
  }
}

/* ---------------- shape mapping (server <-> existing React state) ---------------- */
function passFromApi(p) {
  return {
    id: p.id,
    passNumber: p.passNumber,
    passTitle: p.title, // the UI calls it passTitle
    category: p.category,
    serviceType: p.serviceType,
    fare: p.fare,
    passengerName: p.passengerName,
    gender: p.gender,
    dob: p.dob,
    idType: p.idType,
    idNumber: p.idNumber,
    selfieUrl: p.selfieUrl,
    purchaseDate: p.purchaseDate,
    validFrom: p.validFrom,
    validTill: p.validTill,
    validFromAt: p.validFromAt,
    validTillAt: p.validTillAt,
    validationInfo: p.validationInfo ?? { ...EMPTY_VALIDATION },
  };
}

function passToApi(pass) {
  return {
    id: pass.id,
    passNumber: pass.passNumber,
    title: pass.passTitle,
    category: pass.category,
    serviceType: pass.serviceType,
    fare: pass.fare,
    passengerName: pass.passengerName,
    gender: pass.gender,
    dob: pass.dob,
    idType: pass.idType,
    idNumber: pass.idNumber,
    selfieUrl: pass.selfieUrl,
    purchaseDate: pass.purchaseDate,
    validFrom: pass.validFrom,
    validTill: pass.validTill,
    validFromAt: pass.validFromAt,
    validTillAt: pass.validTillAt,
  };
}

/* ---------------- public API ---------------- */

// -> { firstName, lastName, email, phone, gender, dobISO, linkBusiness, avatarUrl, updatedAt }
export function fetchProfile() {
  return request("/api/profile");
}

export async function saveProfileApi(profile) {
  const avatarUrl = await toPersistentImage(profile.avatarUrl);
  return request("/api/profile", {
    method: "PUT",
    body: {
      firstName: profile.firstName,
      lastName: profile.lastName,
      email: profile.email ?? "",
      phone: profile.phone ?? "",
      gender: profile.gender ?? "",
      dobISO: profile.dobISO ?? "",
      linkBusiness: Boolean(profile.linkBusiness),
      avatarUrl,
    },
  });
}

// -> pass[] in the same shape the React screens already use
export async function fetchPasses() {
  const list = await request("/api/passes");
  return list.map(passFromApi);
}

// Safe to retry: the server ignores a pass id it already stored
export async function createPassApi(pass) {
  const saved = await request("/api/passes", { method: "POST", body: passToApi(pass) });
  return passFromApi(saved);
}

// Rejects with ApiError.code === "PASS_EXPIRED" (409) when the pass has run out
export async function validatePassApi(passId, busNumber, validatedBy = "Self") {
  const saved = await request(`/api/passes/${encodeURIComponent(passId)}/validate`, {
    method: "POST",
    body: { busNumber, validatedBy },
  });
  return passFromApi(saved);
}