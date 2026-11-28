# CineBook — Black-Box Testing Analysis

**Branch:** `testing/blackbox` · **Member:** Member 1 (Black-Box Testing & Defect Reporting) · **Date:** 2026-11-28
**Technique basis:** ISTQB-style specification-based black-box techniques. The application was treated as an opaque system: inputs and observable responses (HTTP status, JSON message/data, rendered UI) were checked against the documented behaviour in `README.md`. `app.py` was read to understand the specification and to design stimuli, but was **not modified**.

---

## 1. Feature selection and justification (Task 10)

The assignment requires six techniques to be applied to the registration, login, search, booking and cancellation features. Selection was driven by **risk, rule density and statefulness**, not by convenience:

| Selected feature | Why it was selected | Techniques that fit it |
|---|---|---|
| **Registration** | Many independent validation rules (name, e-mail, password length/bytes, confirmation, uniqueness). Rich input domain → ideal for partitioning and boundaries. | EP, BVA, Error Guessing |
| **Login / session** | Entry point to every other feature; two distinct role outcomes (customer vs admin) and an unauthenticated outcome. | EP, Decision Table, Error Guessing |
| **Movie search / filter** | Public feature with free-text input and optional genre filter; string handling is a classic source of defects. | EP, Error Guessing |
| **Seat booking** | Highest business value: 1–6 seat limit, distinct labels, availability, server-side price calculation and role guard. | BVA, Decision Table, Scenario-Based |
| **Cancellation & review** | A genuine finite-state lifecycle (pending → confirmed / rejected / cancelled) with guards such as “before showtime” and “owner only”. | State Transition, Scenario-Based, Decision Table |
| **Catalogue administration** | Numeric and textual boundaries (price, description, showtime) plus an irreversible-looking edit guard after a booking exists. | BVA, Error Guessing |

**Excluded / de-prioritised:** poster upload internals and image transcoding (binary file input, heavy to vary manually), CSS layout pixels and the illustrative banner offer (explicitly documented as *not implemented*). These are noted as follow-up work for Member 2 rather than claimed as tested.

---

## 2. Test case derivation approach (Task 10)

1. **Extract test conditions** from the README business rules and API table (e.g. “price must be a whole number from PKR 100 to 10,000”).
2. **Derive partitions and boundaries** for every numeric/textual rule → EP and BVA cases.
3. **Model combinations of conditions** for the booking endpoint → decision table, ensuring each rule (including denial rules) has at least one case.
4. **Model the reservation lifecycle** as states/events/guards → state-transition cases covering valid *and* invalid transitions.
5. **Chain operations into realistic user journeys** → scenario-based cases spanning several endpoints and both roles.
6. **Add experience-based probes** (wildcards, case variants, duplicate submissions, script-like text, past dates) → error-guessing cases.
7. **Map every case to a requirement** and mark the cases best suited to Selenium automation for Member 2 (see `docs/selenium_handoff.md`).

The suite contains **37 atomic test cases** (requirement: ≥ 12), each executed manually against the running application on 2026-11-28.

---

## 3. Technique 1 — Equivalence Partitioning

**Idea:** divide the input domain into classes expected to behave alike; test one representative of each valid and invalid class.

| Input / feature | Valid partition (representative) | Invalid partitions (representatives) | Expected outcome |
|---|---|---|---|
| Registration e-mail | `customer_<ts>@example.com` | `bad_email_<ts>` (no `@`/dot), duplicate of an existing e-mail | valid → `201`; malformed → `400`; duplicate → `409` |
| Login credentials | registered e-mail + correct password | wrong password | valid → `200`; wrong → `401` |
| Movie search term | `Zootopia` (existing title), `NoSuchMovieTitleXYZ` (absent) | special wildcard characters (`%`, `_`) | matching → 1 movie; absent → 0; wildcards should → 0 |
| Reservation role | customer session | anonymous session, admin session | customer → `201`; anonymous → `401`; admin → `403` |

**Cases derived:** TC-01 … TC-05 (5 cases). *Observation:* a follow-up error-guessing probe on the wildcard input (TC-33) exposed defect DR-01.

---

## 4. Technique 2 — Boundary Value Analysis

**Idea:** test exactly at and immediately either side of each documented limit, because errors cluster at boundaries.

| Field / rule | Min−1 | Min | Min+1 | Max−1 | Max | Max+1 | Result |
|---|---|---|---|---|---|---|---|
| Name length (2–80) | 1 char → `400` | 2 chars → `201` | — | — | 80 chars | 81 chars | TC-06, TC-07 |
| Password length (8–64) | 7 chars → `400` | 8 chars → `201` | — | — | 64 chars | 65 chars | TC-08, TC-09 |
| Seats per booking (1–6) | 0 → `400` | 1 → `201` | — | 5 | 6 → `201` | 7 → `400` | TC-10…TC-13 |
| Price (100–10,000, integer) | 99 → `400` | 100 → `201` | — | 9,999 | 10,000 → `201` | 10,001 → `400` | TC-14…TC-17 |
| Description length (≤ 500) | — | — | — | 499 | 500 → `201` | 501 → `400` | TC-18 |

All tested boundaries behaved as specified (16 BVA cases passed). A supplementary probe confirmed that a float price (`650.0`) is correctly rejected by the integer type check.

---

## 5. Technique 3 — Decision Table Testing

**Idea:** represent combinations of conditions and their resulting actions, then derive one case per meaningful rule.

**Decision table — `POST /api/reservations`**

| Rule | C1: session present? | C2: role = customer? | C3: valid JSON + movie exists & future? | C4: seats valid (1–6, distinct, known)? | C5: seats available? | Action / expected response |
|:--:|:--:|:--:|:--:|:--:|:--:|---|
| R1 | No | – | – | – | – | `401` “Please log in first.” |
| R2 | Yes | No (admin) | – | – | – | `403` “Use a customer account to book tickets.” |
| R3 | Yes | Yes | No | – | – | `400`/`404` validation or availability message |
| R4 | Yes | Yes | Yes | No (0/7/duplicate) | – | `400` seat-count / duplicate message |
| R5 | Yes | Yes | Yes | Yes | No | `409` “Some seats are no longer available.” |
| R6 | Yes | Yes | Yes | Yes | Yes | `201` pending booking, price = price × seats |

`-` = don't care. **Cases derived:** TC-19 (R1), TC-20 (R2), TC-10/TC-11/TC-21 (R4), TC-22 (R5), TC-12/TC-13 (R6). A companion table for admin-only endpoints was exercised by TC-23 (`403` for a customer).

---

## 6. Technique 4 — State Transition Testing

**Idea:** model the reservation as a finite-state machine; test each valid transition and at least one invalid transition per state. The full diagram is `docs/state_transition.png`.

| Current state | Event | Guard | Next state | Expected response |
|---|---|---|---|---|
| (none) | Customer books 1–6 seats | future show, available seats | **Pending** | `201`, seats locked |
| Pending | Admin confirms | show not started | **Confirmed** | `200`, seats remain locked |
| Pending | Admin rejects | booking still pending | **Rejected** (terminal) | `200`, seats released |
| Pending | Customer cancels | owner, before showtime | **Cancelled** (terminal) | `200`, seats released |
| Confirmed | Customer cancels | owner, before showtime | **Cancelled** (terminal) | `200`, seats released |
| Confirmed | Admin confirms / rejects again | status is not pending | Confirmed / Rejected | `409` “Only pending bookings can be reviewed.” |
| Rejected / Cancelled | Customer cancels again | status terminal | same state | `409` “This booking cannot be cancelled.” |

**Cases derived:** TC-24…TC-29 (6 cases). All passed, including both seat-release checks.

---

## 7. Technique 5 — Scenario-Based Testing

**Idea:** exercise realistic, multi-step user journeys so that defects in the interaction between components are found — not just isolated endpoint responses.

| Scenario | Journey | Technique goal | Case |
|---|---|---|---|
| Happy-path booking | register → login → search → book → admin confirms → customer views history | Cross-role data consistency | TC-30 |
| Rejection & rebooking | book → admin rejects → seat becomes free → rebook → rejected booking cannot be cancelled | State + data integrity across requests | TC-31 |
| UI journey (Selenium evidence) | sign up → sign in → filter → choose seats → submit → admin confirms | End-to-end browser flow | Screenshots 01–09 |

Both API-level scenarios passed; screenshots of the browser journey are in `reports/blackbox_screenshots/`.

---

## 8. Technique 6 — Error Guessing

**Idea:** use experience and heuristics to probe likely mistakes that formal partitioning may miss.

| Heuristic | Probe | Expected | Case | Outcome |
|---|---|---|---|---|
| Special characters in query | `%`, `_` in `search` | treated literally → 0 results | TC-33 | **FAIL — DR-01** |
| Case-insensitive uniqueness | duplicate e-mail in upper case | `409` duplicate | TC-32 | Pass |
| Confirmation mismatch | password ≠ confirm_password | `400` | TC-34 | Pass |
| Temporal edge | yesterday's showtime on new movie | `400` future showtime | TC-35 | Pass |
| Irreversible edit | change showtime after a booking exists | `409` | TC-36 | Pass |
| Script-like text | `<script>alert(1)</script>` as name | accepted as inert text, never executed | TC-37 | Pass |
| HTTP method confusion | `PATCH` where API defines `PUT` | `405` (harness error corrected before final run) | — | Not a product defect |

---

## 9. Coverage summary

| Technique | Cases | Case IDs | Pass / Fail |
|---|---:|---|---|
| Equivalence Partitioning | 5 | TC-01…TC-05 | 5 / 0 |
| Boundary Value Analysis | 13 | TC-06…TC-18 | 13 / 0 |
| Decision Table Testing | 5 | TC-19…TC-23 | 5 / 0 |
| State Transition Testing | 6 | TC-24…TC-29 | 6 / 0 |
| Scenario-Based Testing | 2 | TC-30…TC-31 | 2 / 0 |
| Error Guessing | 6 | TC-32…TC-37 | 5 / 1 |
| **Total** | **37** | TC-01…TC-37 | **36 / 1** |

Every one of the six required techniques has at least five cases; the six techniques together cover all five target features.

---

## 10. Execution summary and handoff

- **Environment:** local Flask development server (`http://127.0.0.1:5000`), SQLite demo database reset before the recorded run, Python 3.12, Chrome 157 headless for UI evidence.
- **Execution:** all 37 cases executed manually on 2026-11-28. Detailed expected/actual/status values are in `reports/blackbox_results.xlsx`.
- **Defects:** 1 defect raised — **DR-01** (unescaped SQL LIKE wildcards in `GET /api/movies?search=`); full details in `reports/defect_report.md`.
- **Automation handoff:** the stable, high-value cases selected for Member 2's Selenium work, with locators and rationale, are listed in `docs/selenium_handoff.md`.
