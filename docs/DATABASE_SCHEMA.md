# Database Schema

MongoDB via Mongoose (`server/src/models/index.ts`). The same shapes are used by the in-memory **demo mode**
(`server/src/store/MemoryStore.ts`), so the API responds identically in both modes. Mongo internals (`_id`, `__v`) are
stripped from every API response.

All reference data is **sample data** (`server/src/data/`). It is loaded with `npm run seed`.

## Collections at a glance

| Collection | Purpose | Written by |
| --- | --- | --- |
| `helpcategories` | The 8 help categories, their issue types and matcher keywords | Seed script |
| `courses` | Sample course list for the course pickers | Seed script |
| `contacts` | Sample directory of people and offices | Seed script |
| `faqs` | FAQ entries | Seed script |
| `requestlogs` | **Optional**, opt-in anonymous usage metadata | API (only if `ENABLE_REQUEST_LOGGING=true` *and* the student ticks the box) |

There is **no** students/users collection and no collection for message text. Nothing the student types is stored.

---

## `helpcategories`

| Field | Type | Rules |
| --- | --- | --- |
| `slug` | String | required, unique, enum: `coursework`, `attendance`, `lab`, `technical`, `admin`, `exams`, `general`, `not-sure` |
| `name` | String | required, ≤ 80 chars |
| `shortName` | String | required, ≤ 40 chars |
| `description` | String | required, ≤ 300 chars |
| `covers` | [String] | example situations shown on cards |
| `icon` | String | Lucide icon key, e.g. `flask-conical` |
| `keywords` | [String] | words/phrases for the on-device “describe it” matcher |
| `issueTypes` | [{ `value`, `label`, `phrase` }] | category-specific issue types; `phrase` is used in explanations (“laboratory equipment”) |
| `order` | Number | display order, ≥ 0 |
| `createdAt`, `updatedAt` | Date | timestamps |

## `courses`

| Field | Type | Rules |
| --- | --- | --- |
| `code` | String | required, unique, upper-case, pattern `^[A-Z]{2,5}-\d{3}$` (e.g. `CS-250`) |
| `title` | String | required, ≤ 120 chars |
| `department` | String | required |
| `hasLab` | Boolean | lab courses are offered in the Laboratory flow |
| `isSample` | Boolean | `true` for every shipped course |
| `createdAt`, `updatedAt` | Date | timestamps |

## `contacts`

| Field | Type | Rules |
| --- | --- | --- |
| `id` | String | required, unique, pattern `^[a-z0-9-]+$` — stable public id used by the API |
| `name` | String | required, ≤ 120 chars (role-descriptive for samples, e.g. “IT Help Desk”) |
| `role` | String | enum: `instructor`, `ta`, `lab-engineer`, `department-office`, `exam-office`, `it-support`, `student-support`, `advisor`, `finance-office`, `library` |
| `roleLabel` | String | human label, e.g. “Teaching Assistant” |
| `department` | String | required, indexed |
| `categories` | [String] | category slugs this contact handles; indexed |
| `courses` | [String] | course codes; empty = not course-specific; indexed |
| `issueTypes` | [String] | issue-type values handled (must exist in some category) |
| `supportTypes` | [String] | enum: `explanation`, `meeting`, `extension`, `fix`, `information`, `review`, `document` |
| `email` | String | optional, lower-case, email pattern. Sample entries use the reserved `.invalid` domain |
| `office`, `availability`, `preferredChannel` | String | optional |
| `description` | String | required, ≤ 400 chars |
| `tags` | [String] | extra search words (“transcript”, “password”) |
| `verificationStatus` | String | enum `verified` / `demo` / `pending`, default `demo` |
| `priority` | Number | 0–10, lower = earlier when scores tie |
| `createdAt`, `updatedAt` | Date | timestamps |

Text index on `name`, `roleLabel`, `description`, `department` (free-text search itself is done by the shared
`matchesQuery` function so both data modes behave the same).

### Verification status — data integrity rule

| Status | Meaning | UI behaviour |
| --- | --- | --- |
| `verified` | Checked against an official source by the team | Green “Verified” badge; email pre-filled in the `mailto:` link |
| `demo` | Fictional sample entry | Lavender “Demo contact” badge; “Demo address — cannot receive email”; recipient left blank |
| `pending` | Real type of service, details unconfirmed | Amber “Information pending verification” badge; no email shown |

**No shipped entry is `verified`.** A unit test enforces this and that every sample email ends in `.invalid`.

## `faqs`

| Field | Type | Rules |
| --- | --- | --- |
| `id` | String | required, unique |
| `question` | String | required, ≤ 200 chars |
| `answer` | String | required, ≤ 1200 chars |
| `topic` | String | enum `contacts`, `privacy`, `using-the-app` |
| `order` | Number | required |

## `requestlogs` (optional, opt-in)

| Field | Type | Rules |
| --- | --- | --- |
| `category` | String | required, category slug |
| `issueType` | String | optional, ≤ 60 chars |
| `supportType` | String | optional, support-type enum |
| `contactId` | String | optional, ≤ 80 chars |
| `createdAt` | Date | timestamp |

Deliberately excluded: message text, subject, names, CMS IDs, emails, IP addresses, user agents. The API schema is
`.strict()`, so a request containing any other field is rejected.

## Relationships

```
helpcategories.slug ◀── contacts.categories[]
helpcategories.issueTypes[].value ◀── contacts.issueTypes[]
courses.code ◀── contacts.courses[]
contacts.id ◀── requestlogs.contactId (optional)
```

References are by stable string keys rather than ObjectIds so seed data stays readable and ids survive re-seeding.
