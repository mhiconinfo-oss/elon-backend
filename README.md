# Registration API

## Render setup

This repository includes a Render Blueprint for the Node web service. It does
not create a database. In Render, create a PostgreSQL database and the web
service separately, then set the service's `DATABASE_URL` to the database's
internal connection string. Keep both resources in the same Render region.

Set `ALLOWED_ORIGINS` to the exact origin(s) allowed to call the API, separated
by commas (for example, `https://your-site.example`). Do not include paths or
trailing slashes. The web service's health check is `GET /health`.

The service needs a persistent PostgreSQL database and a continuously available
web-service plan for production use. Review current Render pricing before
creating resources. Never commit database credentials to this repository.

## API

Submit a registration to `POST /api/registrations` with
`Content-Type: application/json`. `POST /api/tickets` is retained as an alias.

```json
{
  "fullName": "Alex Guest",
  "email": "alex@example.com",
  "phone": "+1 (415) 555-0100",
  "city": "San Francisco",
  "tiktokUsername": "@alexguest",
  "instagramHandle": "@alex",
  "ticketTier": "vip",
  "guestCount": "2",
  "paymentReferenceId": "PAY-12345",
  "emergencyContact": "Jordan Guest +1 415 555 0101",
  "experience": ["photo_selfies", "live_qa"],
  "question": "What are you building next?",
  "confidentialityAgreed": true,
  "photoConsent": true,
  "eventRulesAgreed": true
}
```

`ticketTier` must be `standard`, `vip`, or `exclusive`; `guestCount` must be
`1`, `2`, or `3+`. `experience` can contain `photo_selfies`, `live_qa`,
`content_collab`, and `signed_merch`. Optional fields can be omitted or empty.
All three agreement fields must be `true`.

Success returns HTTP `201` with a database registration ID and server timestamp:

```json
{
  "status": "received",
  "registrationId": "42",
  "createdAt": "2026-12-23T12:00:00.000Z"
}
```

Invalid input returns HTTP `400` with per-field messages in `fields`; database
errors return HTTP `503`. The API stores submissions in PostgreSQL and does not
send email, verify payment references, or process payments.
