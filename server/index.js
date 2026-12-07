import fs from "node:fs";
import cors from "cors";
import express from "express";
import pg from "pg";

const { Pool } = pg;

/* ======================================================================
 * Config
 * ==================================================================== */
const PORT = Number(process.env.PORT) || 4000;

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is required, e.g. postgres://user:pass@localhost:5432/bmtc");
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Hosted Postgres (Render, Neon, Heroku...) usually needs SSL: set DATABASE_SSL=true
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined,
  max: Number(process.env.PG_POOL_MAX) || 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});
pool.on("error", (err) => console.error("Unexpected PostgreSQL pool error:", err));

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

/* ======================================================================
 * Errors + small helpers
 * ==================================================================== */
class HttpError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "numeric",
  year: "numeric",
});
const timeFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

const part = (parts, type) => parts.find((p) => p.type === type)?.value ?? "";

// 1795000000000 -> "23 Nov 2026, 08:38 AM" (always IST)
function formatIST(ms) {
  const d = new Date(ms);
  const dp = dateFmt.formatToParts(d);
  const tp = timeFmt.formatToParts(d);
  const month = MONTHS[Number(part(dp, "month")) - 1] ?? "";
  return `${part(dp, "day")} ${month} ${part(dp, "year")}, ${part(tp, "hour")}:${part(tp, "minute")} ${part(tp, "dayPeriod").toUpperCase()}`;
}

// 1500 -> "₹ 1500.0", 42.63 -> "₹ 42.63"
function formatFare(n) {
  return `₹ ${Number.isInteger(n * 10) ? n.toFixed(1) : String(n)}`;
}

// "ka57f2522" | "BUS KA57F2522" | "BMTC BUS KA57F2522" -> "BMTC BUS KA57F2522"
function formatBusNumber(raw) {
  if (typeof raw !== "string") return null;
  const cleaned = raw
    .trim()
    .toUpperCase()
    .replace(/\s+/g, " ")
    .replace(/^BMTC\s*/, "")
    .replace(/^BUS\s*/, "");
  if (!/^[A-Z0-9][A-Z0-9 -]{2,19}$/.test(cleaned)) return null;
  return `BMTC BUS ${cleaned}`;
}

/* ---------- input validation ---------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_RE = /^[\p{L} .'-]+$/u;

function optString(value, field, max) {
  if (value == null) return "";
  if (typeof value !== "string") throw new HttpError(400, `${field} must be a string`);
  const v = value.trim();
  if (v.length > max) throw new HttpError(400, `${field} is too long (max ${max})`);
  return v;
}

function reqString(value, field, max) {
  const v = optString(value, field, max);
  if (!v) throw new HttpError(400, `${field} is required`);
  return v;
}

function oneOf(value, field, allowed) {
  if (!allowed.includes(value)) {
    throw new HttpError(400, `${field} must be one of: ${allowed.map((a) => a || '""').join(", ")}`);
  }
  return value;
}

function isValidPastISODate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const real =
    date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
  return real && y >= 1900 && date.getTime() <= Date.now();
}

const MAX_IMAGE_CHARS = 2_500_000;
// Accept only persistable images. blob: URLs die with the page, so they are rejected.
function parseImage(value, field) {
  if (value == null || value === "") return "";
  if (typeof value !== "string") throw new HttpError(400, `${field} must be a string`);
  if (value.length > MAX_IMAGE_CHARS) throw new HttpError(413, `${field} is too large`);
  if (/^data:image\/(png|jpe?g|webp|gif);base64,/.test(value) || /^https:\/\//.test(value)) {
    return value;
  }
  throw new HttpError(
    400,
    `${field} must be a base64 data:image URL or an https URL (blob: URLs cannot be stored)`
  );
}

function parseFare(value) {
  const n =
    typeof value === "number" ? value : Number(String(value ?? "").replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(n) || n < 0 || n > 100000) throw new HttpError(400, "fare is invalid");
  return Math.round(n * 100) / 100;
}

function parseEpochMs(value, field) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0 || !Number.isSafeInteger(Math.trunc(n))) {
    throw new HttpError(400, `${field} must be an epoch timestamp in milliseconds`);
  }
  return Math.trunc(n);
}

function parseProfile(b = {}) {
  const firstName = reqString(b.firstName, "firstName", 50);
  const lastName = reqString(b.lastName, "lastName", 50);
  if (!NAME_RE.test(firstName) || !NAME_RE.test(lastName)) {
    throw new HttpError(400, "Names may only contain letters, spaces, . ' and -");
  }

  const email = optString(b.email, "email", 254);
  if (email && !EMAIL_RE.test(email)) throw new HttpError(400, "email is invalid");

  const phone = optString(b.phone, "phone", 15);
  if (phone && !/^\d{6,15}$/.test(phone)) throw new HttpError(400, "phone must be 6-15 digits");

  const gender = oneOf(optString(b.gender, "gender", 10), "gender", ["", "Male", "Female", "Other"]);

  const dobISO = optString(b.dobISO, "dobISO", 10);
  if (dobISO && !isValidPastISODate(dobISO)) {
    throw new HttpError(400, "dobISO must be a valid past date (YYYY-MM-DD)");
  }

  if (typeof b.linkBusiness !== "boolean") {
    throw new HttpError(400, "linkBusiness must be a boolean");
  }

  return {
    firstName,
    lastName,
    email,
    phone,
    gender,
    dobISO,
    linkBusiness: b.linkBusiness,
    avatarUrl: parseImage(b.avatarUrl, "avatarUrl"),
  };
}

function parsePass(b = {}) {
  const id = reqString(b.id, "id", 100);
  if (!/^[\w.:-]+$/.test(id)) throw new HttpError(400, "id contains invalid characters");

  const passNumber = reqString(b.passNumber, "passNumber", 40).toUpperCase();
  if (!/^[A-Z0-9]{6,40}$/.test(passNumber)) throw new HttpError(400, "passNumber is invalid");

  const validFromAt = parseEpochMs(b.validFromAt, "validFromAt");
  const validTillAt = parseEpochMs(b.validTillAt, "validTillAt");
  if (validTillAt <= validFromAt) throw new HttpError(400, "validTillAt must be after validFromAt");

  const idNumber = optString(b.idNumber, "idNumber", 4);
  if (!/^[A-Za-z0-9]*$/.test(idNumber)) throw new HttpError(400, "idNumber is invalid");

  return {
    id,
    passNumber,
    title: reqString(b.title, "title", 120),
    category: oneOf(b.category, "category", ["Daily", "Weekly", "Monthly"]),
    serviceType: oneOf(b.serviceType ?? "Ordinary", "serviceType", ["Ordinary", "AC"]),
    fare: parseFare(b.fare),
    passengerName: optString(b.passengerName, "passengerName", 100),
    gender: oneOf(optString(b.gender, "gender", 10), "gender", ["", "Male", "Female", "Other"]),
    dob: optString(b.dob, "dob", 20),
    idType: optString(b.idType, "idType", 40),
    idNumber: idNumber.toUpperCase(),
    selfieUrl: parseImage(b.selfieUrl, "selfieUrl"),
    purchaseDate: optString(b.purchaseDate, "purchaseDate", 40),
    validFrom: optString(b.validFrom, "validFrom", 40) || formatIST(validFromAt),
    validTill: optString(b.validTill, "validTill", 40) || formatIST(validTillAt),
    validFromAt,
    validTillAt,
  };
}

/* ======================================================================
 * Row -> API shape
 * ==================================================================== */
const profileFromRow = (r) => ({
  firstName: r.first_name,
  lastName: r.last_name,
  email: r.email,
  phone: r.phone,
  gender: r.gender,
  dobISO: r.dob_iso,
  linkBusiness: r.link_business,
  avatarUrl: r.avatar_url,
  updatedAt: r.updated_at,
});

const passFromRow = (r) => ({
  id: r.id,
  passNumber: r.pass_number,
  title: r.title,
  category: r.category,
  serviceType: r.service_type,
  fare: formatFare(Number(r.fare)),
  passengerName: r.passenger_name,
  gender: r.gender,
  dob: r.dob_text,
  idType: r.id_type,
  idNumber: r.id_number,
  selfieUrl: r.selfie_url,
  purchaseDate: r.purchase_date_text,
  validFrom: r.valid_from_text,
  validTill: r.valid_till_text,
  validFromAt: Number(r.valid_from_at), // BIGINT arrives as a string
  validTillAt: Number(r.valid_till_at),
  validationInfo: r.last_validated
    ? {
        lastValidated: r.last_validated,
        busNumber: r.bus_number,
        validatedBy: r.validated_by,
      }
    : null,
});

/* ======================================================================
 * DB helpers
 * ==================================================================== */
// Creates the user row with the default profile the first time a user id is seen
async function ensureUser(db, userId) {
  await db.query(
    `INSERT INTO users
       (id, first_name, last_name, email, phone, gender, dob_iso, link_business, avatar_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     ON CONFLICT (id) DO NOTHING`,
    [
      userId,
      DEFAULT_PROFILE.firstName,
      DEFAULT_PROFILE.lastName,
      DEFAULT_PROFILE.email,
      DEFAULT_PROFILE.phone,
      DEFAULT_PROFILE.gender,
      DEFAULT_PROFILE.dobISO,
      DEFAULT_PROFILE.linkBusiness,
      DEFAULT_PROFILE.avatarUrl,
    ]
  );
}

async function migrate() {
  const sql = fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8");
  await pool.query(sql);
}

/* ======================================================================
 * App + middleware
 * ==================================================================== */
const app = express();
app.disable("x-powered-by");

// CORS_ORIGINS="https://localhost,https://app.example.com" restricts origins.
// Unset = allow any origin (fine for local development only).
const allowedOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : true,
    methods: ["GET", "POST", "PUT", "OPTIONS"],
    allowedHeaders: ["Content-Type", "x-user-id"],
    maxAge: 86400,
  })
);
app.use(express.json({ limit: "6mb" })); // profile photo / selfie arrive as base64

// NOTE: x-user-id identifies a user but does not authenticate them.
function requireUser(req, _res, next) {
  const userId = req.get("x-user-id");
  if (!userId || !/^[A-Za-z0-9._:@-]{1,100}$/.test(userId)) {
    return next(new HttpError(400, "A valid x-user-id header is required", "USER_ID_REQUIRED"));
  }
  req.userId = userId;
  next();
}

/* ======================================================================
 * Routes
 * ==================================================================== */
app.get(
  "/api/health",
  asyncHandler(async (_req, res) => {
    try {
      await pool.query("SELECT 1");
      res.json({ status: "ok", db: "up", time: new Date().toISOString() });
    } catch {
      res.status(503).json({ status: "degraded", db: "down" });
    }
  })
);

/* ---------- profile ---------- */
app.get(
  "/api/profile",
  requireUser,
  asyncHandler(async (req, res) => {
    await ensureUser(pool, req.userId); // seeds defaults on first read
    const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [req.userId]);
    res.json(profileFromRow(rows[0]));
  })
);

app.put(
  "/api/profile",
  requireUser,
  asyncHandler(async (req, res) => {
    const p = parseProfile(req.body);
    const { rows } = await pool.query(
      `INSERT INTO users
         (id, first_name, last_name, email, phone, gender, dob_iso, link_business, avatar_url, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now())
       ON CONFLICT (id) DO UPDATE SET
         first_name    = EXCLUDED.first_name,
         last_name     = EXCLUDED.last_name,
         email         = EXCLUDED.email,
         phone         = EXCLUDED.phone,
         gender        = EXCLUDED.gender,
         dob_iso       = EXCLUDED.dob_iso,
         link_business = EXCLUDED.link_business,
         avatar_url    = EXCLUDED.avatar_url,
         updated_at    = now()
       RETURNING *`,
      [
        req.userId,
        p.firstName,
        p.lastName,
        p.email,
        p.phone,
        p.gender,
        p.dobISO,
        p.linkBusiness,
        p.avatarUrl,
      ]
    );
    res.json(profileFromRow(rows[0]));
  })
);

/* ---------- passes ---------- */
app.get(
  "/api/passes",
  requireUser,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      "SELECT * FROM passes WHERE user_id = $1 ORDER BY created_at DESC, id",
      [req.userId]
    );
    res.json(rows.map(passFromRow));
  })
);

// Idempotent: re-sending the same pass id (e.g. a retry after a dropped
// connection) returns the stored pass instead of creating a duplicate.
app.post(
  "/api/passes",
  requireUser,
  asyncHandler(async (req, res) => {
    const p = parsePass(req.body);
    await ensureUser(pool, req.userId);

    const inserted = await pool.query(
      `INSERT INTO passes
         (id, user_id, pass_number, title, category, service_type, fare,
          passenger_name, gender, dob_text, id_type, id_number, selfie_url,
          purchase_date_text, valid_from_text, valid_till_text, valid_from_at, valid_till_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
       ON CONFLICT (id) DO NOTHING
       RETURNING *`,
      [
        p.id,
        req.userId,
        p.passNumber,
        p.title,
        p.category,
        p.serviceType,
        p.fare,
        p.passengerName,
        p.gender,
        p.dob,
        p.idType,
        p.idNumber,
        p.selfieUrl,
        p.purchaseDate,
        p.validFrom,
        p.validTill,
        p.validFromAt,
        p.validTillAt,
      ]
    );

    if (inserted.rows.length > 0) {
      return res.status(201).json(passFromRow(inserted.rows[0]));
    }

    // Already exists: return it if it is this user's, otherwise refuse
    const existing = await pool.query("SELECT * FROM passes WHERE id = $1 AND user_id = $2", [
      p.id,
      req.userId,
    ]);
    if (existing.rows.length === 0) {
      throw new HttpError(409, "Pass id is already in use", "PASS_ID_CONFLICT");
    }
    res.status(200).json(passFromRow(existing.rows[0]));
  })
);

app.post(
  "/api/passes/:id/validate",
  requireUser,
  asyncHandler(async (req, res) => {
    const busNumber = formatBusNumber(req.body?.busNumber);
    if (!busNumber) throw new HttpError(400, "busNumber is required and must look like KA57F2522");

    const validatedBy = optString(req.body?.validatedBy, "validatedBy", 40) || "Self";

    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      // Lock the row so two simultaneous validations cannot interleave
      const found = await client.query(
        "SELECT * FROM passes WHERE id = $1 AND user_id = $2 FOR UPDATE",
        [req.params.id, req.userId]
      );
      if (found.rows.length === 0) {
        await client.query("ROLLBACK");
        throw new HttpError(404, "Pass not found", "PASS_NOT_FOUND");
      }
      const passRow = found.rows[0];

      const at = Date.now(); // server clock decides, never the client's
      if (at >= Number(passRow.valid_till_at)) {
        await client.query("ROLLBACK");
        throw new HttpError(409, "This pass has expired", "PASS_EXPIRED");
      }
      if (at < Number(passRow.valid_from_at)) {
        await client.query("ROLLBACK");
        throw new HttpError(409, "This pass is not valid yet", "PASS_NOT_STARTED");
      }

      const updated = await client.query(
        `UPDATE passes
            SET last_validated = $1, bus_number = $2, validated_by = $3
          WHERE id = $4
        RETURNING *`,
        [formatIST(at), busNumber, validatedBy, passRow.id]
      );

      await client.query(
        `INSERT INTO pass_validations (pass_id, bus_number, validated_by, validated_at)
         VALUES ($1, $2, $3, to_timestamp($4::double precision / 1000))`,
        [passRow.id, busNumber, validatedBy, at]
      );

      await client.query("COMMIT");
      res.json(passFromRow(updated.rows[0]));
    } catch (err) {
      if (!(err instanceof HttpError)) await client.query("ROLLBACK").catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  })
);

/* ======================================================================
 * 404 + error handler
 * ==================================================================== */
app.use("/api", (_req, _res, next) => next(new HttpError(404, "Not found", "NOT_FOUND")));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, code: err.code });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large", code: "TOO_LARGE" });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body", code: "BAD_JSON" });
  }
  if (err.code === "23505") {
    return res
      .status(409)
      .json({ error: "That pass number already exists", code: "PASS_NUMBER_EXISTS" });
  }
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error", code: "INTERNAL" });
});

/* ======================================================================
 * Start + graceful shutdown
 * ==================================================================== */
let server;

async function start() {
  if (process.env.AUTO_MIGRATE !== "false") {
    await migrate(); // schema.sql is idempotent
    console.log("Database schema is up to date");
  }
  server = app.listen(PORT, () => console.log(`BMTC pass API listening on :${PORT}`));
}

async function shutdown(signal) {
  console.log(`${signal} received, shutting down`);
  server?.close(async () => {
    await pool.end().catch(() => {});
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});