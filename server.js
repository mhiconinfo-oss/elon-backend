const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const TICKET_TIERS = new Set(["standard", "vip", "exclusive"]);
const GUEST_COUNTS = new Set(["1", "2", "3+"]);
const EXPERIENCES = new Set([
  "photo_selfies",
  "live_qa",
  "content_collab",
  "signed_merch",
]);

function optionalText(value, maxLength) {
  if (value === undefined || value === null || value === "") {
    return { value: null };
  }
  if (typeof value !== "string") {
    return { error: "Must be text." };
  }
  const text = value.trim();
  if (text.length > maxLength) {
    return { error: `Must be ${maxLength} characters or fewer.` };
  }
  return { value: text || null };
}

function validateRegistration(body) {
  const fields = {};
  const textField = (key, label, value, maxLength, required) => {
    const result = optionalText(value, maxLength);
    if (result.error) {
      fields[key] = result.error;
    } else if (required && !result.value) {
      fields[key] = `${label} is required.`;
    }
    return result.value;
  };

  const fullName = textField("fullName", "Full name", body.fullName, 120, true);
  const email = textField("email", "Email address", body.email, 254, true);
  const phone = textField("phone", "Phone number", body.phone, 40, true);
  const city = textField("city", "City / location", body.city, 120, false);
  const tiktokUsername = textField(
    "tiktokUsername",
    "TikTok username",
    body.tiktokUsername,
    40,
    true,
  );
  const instagramHandle = textField(
    "instagramHandle",
    "Instagram handle",
    body.instagramHandle,
    40,
    false,
  );
  const paymentReferenceId = textField(
    "paymentReferenceId",
    "Payment confirmation / reference ID",
    body.paymentReferenceId,
    120,
    true,
  );
  const emergencyContact = textField(
    "emergencyContact",
    "Emergency contact",
    body.emergencyContact,
    180,
    false,
  );
  const question = textField(
    "question",
    "Question or shoutout",
    body.question,
    1000,
    false,
  );

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fields.email = "Enter a valid email address.";
  }

  if (phone) {
    const digits = phone.replace(/\D/g, "");
    if (!/^\+?[0-9\s().-]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
      fields.phone = "Enter a valid international phone number.";
    }
  }

  if (!TICKET_TIERS.has(body.ticketTier)) {
    fields.ticketTier = "Select a valid ticket tier.";
  }
  if (!GUEST_COUNTS.has(body.guestCount)) {
    fields.guestCount = "Select a guest count.";
  }
  const experience = body.experience === undefined ? [] : body.experience;
  if (
    !Array.isArray(experience) ||
    experience.some((item) => !EXPERIENCES.has(item))
  ) {
    fields.experience = "Select valid event experiences.";
  }
  for (const [key, label] of [
    ["confidentialityAgreed", "Confidentiality agreement"],
    ["photoConsent", "Photo and video consent"],
    ["eventRulesAgreed", "Event rules agreement"],
  ]) {
    if (body[key] !== true) {
      fields[key] = `${label} must be accepted.`;
    }
  }

  if (Object.keys(fields).length) {
    return { fields };
  }

  return {
    value: {
      fullName,
      email: email.toLowerCase(),
      phone,
      city,
      tiktokUsername,
      instagramHandle,
      ticketTier: body.ticketTier,
      guestCount: body.guestCount,
      paymentReferenceId,
      emergencyContact,
      experience,
      question,
      confidentialityAgreed: body.confidentialityAgreed,
      photoConsent: body.photoConsent,
      eventRulesAgreed: body.eventRulesAgreed,
    },
  };
}

function createApp(pool, allowedOrigins = []) {
  const app = express();
  const originAllowlist = new Set(allowedOrigins);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || originAllowlist.has(origin)) {
          return callback(null, true);
        }
        return callback(new Error("Origin is not allowed by CORS."));
      },
    }),
  );
  app.use(express.json({ limit: "16kb" }));

  app.get("/health", async (req, res) => {
    try {
      await pool.query("SELECT 1");
      return res.json({ ok: true });
    } catch (error) {
      console.error("Health check failed:", error.message);
      return res.status(503).json({ ok: false });
    }
  });

  async function submitRegistration(req, res) {
    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({
        error: "Validation failed.",
        fields: { form: "Submit a JSON object." },
      });
    }

    const result = validateRegistration(body);
    if (result.fields) {
      return res.status(400).json({
        error: "Validation failed.",
        fields: result.fields,
      });
    }

    const registration = result.value;
    try {
      const { rows } = await pool.query(
        `INSERT INTO event_registrations (
          full_name, email, phone, city, tiktok_username, instagram_handle,
          ticket_tier, guest_count, payment_reference_id, emergency_contact,
          experience, question, confidentiality_agreed, photo_consent,
          event_rules_agreed
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15
        )
        RETURNING id, created_at`,
        [
          registration.fullName,
          registration.email,
          registration.phone,
          registration.city,
          registration.tiktokUsername,
          registration.instagramHandle,
          registration.ticketTier,
          registration.guestCount,
          registration.paymentReferenceId,
          registration.emergencyContact,
          registration.experience,
          registration.question,
          registration.confidentialityAgreed,
          registration.photoConsent,
          registration.eventRulesAgreed,
        ],
      );

      res.set("Cache-Control", "no-store");
      return res.status(201).json({
        status: "received",
        registrationId: rows[0].id,
        createdAt: rows[0].created_at,
      });
    } catch (error) {
      console.error("Registration persistence failed:", error.message);
      return res.status(503).json({
        error: "Registration could not be saved. Please try again later.",
      });
    }
  }

  app.post("/api/registrations", submitRegistration);
  app.post("/api/tickets", submitRegistration);

  app.use((error, req, res, next) => {
    if (error.type === "entity.too.large") {
      return res.status(413).json({ error: "Request body is too large." });
    }
    if (error.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Request body must be valid JSON." });
    }
    if (error.message === "Origin is not allowed by CORS.") {
      return res.status(403).json({ error: "Origin is not allowed." });
    }
    console.error("Request failed:", error.message);
    return res.status(500).json({ error: "Internal server error." });
  });

  return app;
}

async function start() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL must be configured before the server starts.");
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  await pool.query(`
    CREATE TABLE IF NOT EXISTS event_registrations (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      city TEXT,
      tiktok_username TEXT NOT NULL,
      instagram_handle TEXT,
      ticket_tier TEXT NOT NULL CHECK (ticket_tier IN ('standard', 'vip', 'exclusive')),
      guest_count TEXT NOT NULL CHECK (guest_count IN ('1', '2', '3+')),
      payment_reference_id TEXT NOT NULL,
      emergency_contact TEXT,
      experience TEXT[] NOT NULL DEFAULT '{}',
      question TEXT,
      confidentiality_agreed BOOLEAN NOT NULL CHECK (confidentiality_agreed),
      photo_consent BOOLEAN NOT NULL CHECK (photo_consent),
      event_rules_agreed BOOLEAN NOT NULL CHECK (event_rules_agreed),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  const app = createApp(pool, allowedOrigins);
  const port = process.env.PORT || 3000;
  const server = app.listen(port, () => {
    console.log(`API listening on port ${port}`);
  });

  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => {
      server.close(() => {
        pool.end().then(() => process.exit(0));
      });
    });
  }
}

if (require.main === module) {
  start().catch((error) => {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  });
}

module.exports = { createApp, validateRegistration };
