# API Documentation

Base URL: `http://localhost:4000/api` (in development the Vite dev server proxies `/api`).
All responses are JSON. Request bodies are limited to 10 KB.

## Conventions

**Success:** list and item endpoints return `{ "data": … }` (lists may add `meta`).

**Errors** always use one shape, with messages written for people, never stack traces:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Some of the information sent was not valid.", "details": [{ "field": "role", "message": "Invalid option …" }] } }
```

| Status | `code` | When |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Query, params or body failed Zod validation (including unknown body fields) |
| 400 | `BAD_JSON` | Body is not valid JSON |
| 403 | `LOGGING_DISABLED` | `POST /requests` while logging is disabled |
| 404 | `CATEGORY_NOT_FOUND`, `CONTACT_NOT_FOUND`, `NOT_FOUND` | Missing resource or unknown route |
| 500 | `SERVER_ERROR` | Unexpected failure (details only in server logs) |

Logging: the server logs method, **path** and status only — never query strings or bodies.

---

## `GET /health`

```json
{ "status": "ok", "dataMode": "demo" }
```

`dataMode` is `mongodb` or `demo`.

## `GET /config`

```json
{ "dataMode": "demo", "requestLoggingEnabled": false }
```

Used by the client to describe data handling accurately and to decide whether to show the opt-in checkbox.

## `GET /categories`

Returns the 8 categories in display order.

```json
{ "data": [ { "slug": "lab", "name": "Laboratory Assistance", "shortName": "Labs",
  "description": "Lab equipment, software tools, …", "covers": ["Equipment not working during a lab", "…"],
  "icon": "flask-conical", "keywords": ["lab", "oscilloscope", "…"],
  "issueTypes": [ { "value": "equipment", "label": "Equipment or hardware", "phrase": "laboratory equipment" } ],
  "order": 3 } ] }
```

## `GET /categories/:slug`

`slug` must be one of the category slugs (else 400). Returns `{ "data": Category }`.

## `GET /courses`

| Query | Type | Notes |
| --- | --- | --- |
| `q` | string ≤ 60 | matches code or title, case-insensitive |

```json
{ "data": [ { "code": "CS-250", "title": "Data Structures & Algorithms", "department": "Department of Computing (sample)", "hasLab": true, "isSample": true } ] }
```

## `GET /contacts`

| Query | Type | Notes |
| --- | --- | --- |
| `q` | string ≤ 80 | every word must appear in name, role, department, description, office, courses, issue types or tags |
| `category` | category slug | |
| `department` | string | exact department name (see `/departments`) |
| `role` | contact role enum | e.g. `ta`, `it-support` |
| `course` | course code | e.g. `CS-250` (case-insensitive) |

```json
{ "data": [ Contact, … ], "meta": { "count": 2 } }
```

Ordering: general offices/services first, then course contacts, alphabetically. See
[DATABASE_SCHEMA.md](DATABASE_SCHEMA.md#contacts) for the `Contact` shape.

## `GET /contacts/:id`

`id` pattern `^[a-z0-9-]{1,80}$`. Returns `{ "data": Contact }` or 404 `CONTACT_NOT_FOUND`.

## `GET /departments`

`{ "data": ["Department of Computing (sample)", …] }`

## `GET /faqs`

`{ "data": [ { "id": "sends-emails", "topic": "privacy", "order": 5, "question": "…", "answer": "…" } ] }`

---

## `POST /recommendations`

Ranks contacts for a student’s situation. **Only structured choices are accepted** — the schema is strict, so free text
such as a description is rejected (data minimisation).

Request:

```json
{ "category": "lab", "courseCode": "EE-221", "issueType": "equipment", "supportType": "fix" }
```

| Field | Required | Rules |
| --- | --- | --- |
| `category` | yes | category slug |
| `courseCode` | no | `^[A-Z]{2,5}-\d{3}$` (upper-cased). Unknown courses are ignored rather than failing |
| `issueType` | no | `^[a-z-]{2,40}$` |
| `supportType` | no | `explanation` · `meeting` · `extension` · `fix` · `information` · `review` · `document` |

Response (abridged):

```json
{ "data": {
  "matchType": "specific",
  "explanation": "Your issue appears to be related to laboratory equipment. A lab engineer for Digital Logic Design is likely the most appropriate first contact. If they cannot resolve it, your teaching assistant is a good next step.",
  "primary": {
    "contact": { "id": "electronics-lab-engineer", "roleLabel": "Lab Engineer", "verificationStatus": "demo", "…": "…" },
    "score": 131.5,
    "confidence": "strong",
    "reasons": [
      "Listed under Laboratory Assistance",
      "Listed for EE-221 Digital Logic Design",
      "Deals with laboratory equipment",
      "Can help with fixing technical problems",
      "Usually the right first step for this kind of request"
    ]
  },
  "alternatives": [ { "contact": { "id": "ee-221-ta", "…": "…" }, "score": 109.5, "confidence": "strong", "reasons": ["…"] } ]
} }
```

### Scoring (server/src/services/recommendation.ts)

| Signal | Points |
| --- | --- |
| Contact handles the category | 40 (required — otherwise excluded) |
| Contact is listed for the selected course | +30 (course-specific contacts for *other* courses, or when no course is known, are excluded) |
| Contact handles the issue type | +20 |
| Contact offers the requested support type | +10 |
| “Usual first step” table, e.g. `coursework:extension → instructor +18`, `lab:fix → lab-engineer +18` | +4 … +18 |
| Tie-breaker | −0.5 × `priority` |

Confidence: ≥ 85 strong, ≥ 60 good, otherwise possible. Up to 3 results (1 primary + 2 alternatives).
If nothing qualifies, `matchType` is `fallback` and guidance contacts (advisor, academic office) are returned.

## `POST /requests` (optional)

Stores anonymous usage metadata **only** if the server sets `ENABLE_REQUEST_LOGGING=true` and the student ticked the
opt-in box. Strict schema — any other field is rejected.

```json
{ "category": "exams", "issueType": "recheck", "supportType": "review", "contactId": "exams-office" }
```

`201 { "data": { "stored": true } }` · `403 LOGGING_DISABLED` when turned off.
