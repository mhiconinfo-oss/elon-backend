const assert = require("node:assert/strict");
const { test } = require("node:test");
const { createApp, validateRegistration } = require("../server");

const validRegistration = {
  fullName: "Alex Guest",
  email: "ALEX@example.com",
  phone: "+1 (415) 555-0100",
  city: "San Francisco",
  tiktokUsername: "@alexguest",
  instagramHandle: "@alex",
  ticketTier: "vip",
  guestCount: "2",
  paymentReferenceId: "PAY-12345",
  emergencyContact: "Jordan Guest +1 415 555 0101",
  experience: ["photo_selfies", "live_qa"],
  question: "What are you building next?",
  confidentialityAgreed: true,
  photoConsent: true,
  eventRulesAgreed: true,
};

test("validates and normalizes a complete registration", () => {
  const result = validateRegistration(validRegistration);

  assert.equal(result.fields, undefined);
  assert.equal(result.value.email, "alex@example.com");
  assert.equal(result.value.ticketTier, "vip");
  assert.deepEqual(result.value.experience, ["photo_selfies", "live_qa"]);
});

test("returns field errors for malformed email, phone, and missing consent", () => {
  const result = validateRegistration({
    ...validRegistration,
    email: "not-an-email",
    phone: "123",
    photoConsent: false,
  });

  assert.match(result.fields.email, /valid email/i);
  assert.match(result.fields.phone, /valid international/i);
  assert.match(result.fields.photoConsent, /must be accepted/i);
});

test("rejects invalid ticket selections and experience values", () => {
  const result = validateRegistration({
    ...validRegistration,
    ticketTier: "founders",
    experience: ["unlisted"],
  });

  assert.match(result.fields.ticketTier, /valid ticket tier/i);
  assert.match(result.fields.experience, /valid event experiences/i);
});

test("rejects absent required fields", () => {
  const result = validateRegistration({});

  assert.ok(result.fields.fullName);
  assert.ok(result.fields.email);
  assert.ok(result.fields.phone);
  assert.ok(result.fields.paymentReferenceId);
});

test("allows optional experience checkboxes to be left empty", () => {
  const result = validateRegistration({
    ...validRegistration,
    experience: undefined,
  });

  assert.equal(result.fields, undefined);
  assert.deepEqual(result.value.experience, []);
});

test("registration endpoint persists valid data and returns its database ID", async (t) => {
  let insertedValues;
  const createdAt = "2026-12-23T12:00:00.000Z";
  const pool = {
    async query(sql, values) {
      assert.match(sql, /INSERT INTO event_registrations/);
      insertedValues = values;
      return { rows: [{ id: "42", created_at: createdAt }] };
    },
  };
  const server = createApp(pool).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(
    () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  );

  const response = await fetch(
    `http://127.0.0.1:${server.address().port}/api/registrations`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validRegistration),
    },
  );
  const payload = await response.json();

  assert.equal(response.status, 201);
  assert.deepEqual(payload, {
    status: "received",
    registrationId: "42",
    createdAt,
  });
  assert.equal(insertedValues[0], validRegistration.fullName);
  assert.equal(insertedValues[6], validRegistration.ticketTier);
  assert.equal(insertedValues[8], validRegistration.paymentReferenceId);
  assert.deepEqual(insertedValues[10], validRegistration.experience);
});

test("invalid registrations are not inserted", async (t) => {
  let queryCount = 0;
  const pool = {
    async query() {
      queryCount += 1;
      throw new Error("Unexpected database write");
    },
  };
  const server = createApp(pool).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(
    () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  );

  const response = await fetch(
    `http://127.0.0.1:${server.address().port}/api/registrations`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    },
  );
  const payload = await response.json();

  assert.equal(response.status, 400);
  assert.equal(queryCount, 0);
  assert.ok(payload.fields.fullName);
});
