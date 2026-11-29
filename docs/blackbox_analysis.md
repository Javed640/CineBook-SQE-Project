# CineBook — Black-Box Testing Analysis

**Branch:** `testing/blackbox` · **Member:** Member 1 (Black-Box Testing & Defect Reporting) · **Date:** 2026-11-28
**Technique basis:** specification-based black-box techniques. The application was treated as an opaque system: inputs and observable responses (HTTP status, JSON message/data, rendered UI) were compared with the documented behaviour in `README.md`. `app.py` was read only to understand the specification and design stimuli; it was **not modified**.

---

## Task-to-section traceability (corrected numbering)

| Assignment task | Where it is addressed |
|---|---|
| Task 2 — Identify at least five test scenarios | `docs/test_scenarios.md` (S-01 … S-09) |
| Task 3 — Apply Equivalence Partitioning | Section 3 of this document |
| Task 4 — Apply Boundary Value Analysis | Section 4 of this document |
| Task 5 — Apply Decision Table Testing | Section 5 of this document |
| Task 6 — Apply State Transition Testing | Section 6 of this document |
| Task 7 — Apply Scenario-Based Testing | Section 7 of this document |
| Task 8 — Apply Error Guessing | Section 8 of this document |
| Task 9 — Design at least 12 test cases covering all six techniques | Section 9 — 49 cases designed |
| Task 10 — Justify feature selection and explain derivation | Sections 1 and 2 of this document |
| Task 11 — Execute all test cases manually | Section 10; `reports/blackbox_results.xlsx` |
| Task 12 — Record actual results and Pass/Fail | Section 10; `reports/blackbox_results.xlsx` |
| Task 13 — Document defects with reproduction steps and screenshots | `reports/defect_report.md`; screenshots 10, 11 |
| Task 14 — Share selected cases with Member 2 for Selenium | `docs/selenium_handoff.md`; verification in `reports/Member_2_Javed_Ali/Selenium_Report.md` |

---

## 1. Feature selection and justification (Task 10)

Selection was driven by **risk, rule density and statefulness**, not by convenience.

| Selected feature | Why it was selected | Techniques that fit it |
|---|---|---|
| **Registration** | Many independent validation rules (name, e-mail, password length/bytes, confirmation, uniqueness). Rich input domain. | EP, BVA, Error Guessing |
| **Login / session** | Entry point to every other feature; customer, admin and unauthenticated outcomes. | EP, Decision Table, Error Guessing |
| **Movie search / filter** | Public free-text input; string handling is a classic source of defects. | EP, Error Guessing |
| **Seat booking** | Highest business value: 1–6 seat limit, distinct labels, availability, server-side price and role guard. | BVA, Decision Table, Scenario-Based |
| **Cancellation & review** | A genuine finite-state lifecycle with “before showtime” and “owner only” guards. | State Transition, Scenario-Based, Decision Table |
| **Catalogue administration** | Numeric/textual boundaries and an edit guard after a booking exists. | BVA, Error Guessing |

**Excluded / de-prioritised:** poster-upload internals and image transcoding, CSS pixel layout and the illustrative banner offer (documented as *not implemented*).

---

## 2. Test case derivation approach (Task 10)

| Step | Derivation action | Resulting technique |
|---|---|---|
| 1 | Extract test conditions from README business rules and the API table. | All |
| 2 | Derive valid/invalid input classes for every rule. | EP |
| 3 | Derive min−1, min, min+1, max−1, max and max+1 values for every numeric/textual limit. | BVA |
| 4 | Combine conditions into rules, including denial rules. | Decision Table |
| 5 | Model the reservation lifecycle as states, events and guards. | State Transition |
| 6 | Chain operations into realistic multi-step user journeys. | Scenario-Based |
| 7 | Add experience-based probes (wildcards, case variants, script text, past dates). | Error Guessing |
| 8 | Map each case to a requirement and mark automation candidates. | Traceability |

The suite contains **49 atomic test cases** (requirement ≥ 12): 37 executed initially and 12 supplementary cases (TC-38 … TC-49) added after review.

---

## 3. Equivalence Partitioning (Task 3)

**Method:** divide each input domain into classes expected to behave alike and test one representative per valid and invalid class.

| Test Case ID | Input / feature | Partition tested | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TC-01 | Registration data | Valid class (name, unique e-mail, matching password) | HTTP 201, “Account created. Please log in.” | HTTP 201, same message | Pass |
| TC-02 | Registration e-mail | Invalid class (no `@`/dot) | HTTP 400, “Enter a valid email.” | HTTP 400, same message | Pass |
| TC-03 | Login credentials | Valid class (correct password) | HTTP 200 with user data | HTTP 200 with user data | Pass |
| TC-04 | Login credentials | Invalid class (wrong password) | HTTP 401, “Invalid email or password.” | HTTP 401, same message | Pass |
| TC-05 | Search term | Valid class with no matching title | HTTP 200 with empty list | HTTP 200, `data=[]` | Pass |

*Observation:* a follow-up error-guessing probe on the wildcard input (TC-33) exposed defect DR-01.

---

## 4. Boundary Value Analysis (Task 4)

**Method:** for each documented limit, test the six classic points **min−1, min, min+1, max−1, max, max+1**. Numbered test cases cover the four outer points that can be rejected/accepted at the limit; the two interior points were verified by supplementary probes (P-1 … P-7) on 2026-11-28 and are shown with their observed results so that **every BVA value is explicit**. All probes returned the expected success response.

| Test Case / probe | Rule | Input value | Boundary point | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| TC-06 | Name 2–80 | 1 character | min−1 | 400, “Name must be 2–80 characters.” | 400, same message | Pass |
| TC-07 | Name 2–80 | 2 characters | min | 201 | 201 | Pass |
| P-1 | Name 2–80 | 3 characters (`Ali`) | min+1 | 201 | 201, “Account created.” | Pass |
| P-2 | Name 2–80 | 79 characters | max−1 | 201 | 201, “Account created.” | Pass |
| TC-38 | Name 2–80 | 80 characters | max | 201 | 201 | Pass |
| TC-39 | Name 2–80 | 81 characters | max+1 | 400, name message | 400, same message | Pass |
| TC-08 | Password 8–64 | 7 characters | min−1 | 400, password message | 400, same message | Pass |
| TC-09 | Password 8–64 | 8 characters | min | 201 | 201 | Pass |
| P-3 | Password 8–64 | 9 characters | min+1 | 201 | 201, “Account created.” | Pass |
| P-4 | Password 8–64 | 63 characters | max−1 | 201 | 201, “Account created.” | Pass |
| TC-40 | Password 8–64 | 64 characters | max | 201 | 201 | Pass |
| TC-41 | Password 8–64 | 65 characters | max+1 | 400, password message | 400, same message | Pass |
| P-5 | Password ≤ 72 UTF-8 bytes | 71 bytes (`é`×35 + `a`) | byte max−1 | 201 | 201, “Account created.” | Pass |
| TC-46 | Password ≤ 72 UTF-8 bytes | 72 bytes (`é`×36) | byte max | 201 | 201 | Pass |
| TC-47 | Password ≤ 72 UTF-8 bytes | 73 bytes (`é`×36 + `a`) | byte max+1 | 400, password message | 400, same message | Pass |
| TC-10 | Seats per booking 1–6 | 0 seats | min−1 | 400, “Select between 1 and 6 seats.” | 400, same message | Pass |
| TC-12 | Seats per booking 1–6 | 1 seat | min | 201 | 201, pending booking | Pass |
| P-6 | Seats per booking 1–6 | 2 seats (`A3`, `A4`) | interior | 201 | 201, pending booking | Pass |
| TC-43 | Seats per booking 1–6 | 5 seats | max−1 | 201 | 201, pending booking | Pass |
| TC-13 | Seats per booking 1–6 | 6 seats | max | 201, total = 6 × price | 201, total PKR 5,700 | Pass |
| TC-11 | Seats per booking 1–6 | 7 seats | max+1 | 400, seat-count message | 400, same message | Pass |
| TC-14 | Price 100–10,000 | 99 | min−1 | 400, price message | 400, same message | Pass |
| TC-15 | Price 100–10,000 | 100 | min | 201 | 201 | Pass |
| TC-44 | Price 100–10,000 | 101 | min+1 | 201 | 201 | Pass |
| TC-45 | Price 100–10,000 | 9,999 | max−1 | 201 | 201 | Pass |
| TC-16 | Price 100–10,000 | 10,000 | max | 201 | 201 | Pass |
| TC-17 | Price 100–10,000 | 10,001 | max+1 | 400, price message | 400, same message | Pass |
| P-7 | Description ≤ 500 | 499 characters | max−1 | 201 | 201, “Movie added.” | Pass |
| TC-42 | Description ≤ 500 | 500 characters | max | 201 | 201 | Pass |
| TC-18 | Description ≤ 500 | 501 characters | max+1 | 400, description message | 400, same message | Pass |

**Notes on the remaining values:** for a “≤ maximum” rule (description, password bytes) there is no lower boundary to test, so those cells are marked *not applicable* rather than left blank. For the 2–80 and 8–64 ranges the interior values (min+1, max−1) are now explicitly verified by probes P-1 … P-4 and P-6. The 72-byte rule has no separate lower boundary because the character-length rule (8–64) governs the minimum. **All 23 numbered BVA cases and all 7 probes passed.**

---

## 5. Decision Table Testing (Task 5)

**Method:** list conditions and actions, then derive one case per meaningful rule. Decision table for `POST /api/reservations` (`–` = don't care):

| Rule | C1: session present? | C2: role = customer? | C3: valid movie & future show? | C4: seats valid (1–6, distinct)? | C5: seats available? | Action / expected response |
|:--:|:--:|:--:|:--:|:--:|:--:|---|
| R1 | No | – | – | – | – | 401 “Please log in first.” |
| R2 | Yes | No (admin) | – | – | – | 403 “Use a customer account to book tickets.” |
| R3 | Yes | Yes | No | – | – | 400 / 404 validation message |
| R4 | Yes | Yes | Yes | No | – | 400 seat-count / duplicate message |
| R5 | Yes | Yes | Yes | Yes | No | 409 “Some seats are no longer available.” |
| R6 | Yes | Yes | Yes | Yes | Yes | 201 pending booking, price × seats |

**Rule-to-case mapping and results**

| Rule | Test Case ID | Input / Test Data | Expected Result | Actual Result | Status |
|:--:|---|---|---|---|---|
| R1 | TC-19 | no session, movie 1, `["A1"]` | 401, login message | 401, same message | Pass |
| R2 | TC-20 | admin session, movie 1, `["A2"]` | 403, admin message | 403, same message | Pass |
| R3 | TC-48 | `movie_id="1"` (string) | 400, “Movie ID must be an integer.” | 400, same message | Pass |
| R3 | TC-49 | `movie_id=999999` | 404, “Movie is not available.” | 404, same message | Pass |
| R4 | TC-10, TC-11, TC-21 | 0 seats / 7 seats / duplicate `C1` | 400 seat-count / duplicate | 400, same messages | Pass |
| R5 | TC-22 | already locked seat `A1` | 409, availability message | 409, same message | Pass |
| R6 | TC-12, TC-13 | 1 seat / 6 seats | 201 pending, correct total | 201 pending, correct total | Pass |

A companion table for admin-only endpoints was exercised by TC-23 (customer → 403).

---

## 6. State Transition Testing (Task 6)

**Method:** model the reservation as a finite-state machine; test each valid transition and at least one invalid transition per state. Diagram: `docs/state_transition.png`.

| Current state | Event | Guard | Next state | Expected Result |
|---|---|---|---|---|
| (none) | Customer books 1–6 seats | future show, seats free | Pending | 201, seats locked |
| Pending | Admin confirms | show not started | Confirmed | 200, seats remain locked |
| Pending | Admin rejects | still pending | Rejected (terminal) | 200, seats released |
| Pending | Customer cancels | owner, before showtime | Cancelled (terminal) | 200, seats released |
| Confirmed | Customer cancels | owner, before showtime | Cancelled (terminal) | 200, seats released |
| Confirmed | Admin confirms/rejects again | status no longer pending | **Confirmed (unchanged)** | 409, “Only pending bookings can be reviewed.” |
| Rejected / Cancelled | Customer cancels again | terminal status | **unchanged** | 409, “This booking cannot be cancelled.” |

**Invalid transitions never change the stored state** — a 409 response leaves the booking where it was.

| Test Case ID | Transition exercised | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| TC-24 | Pending → Confirmed | 200, status `confirmed` | 200, `confirmed` | Pass |
| TC-25 | Confirmed → Confirmed (invalid) | 409, unchanged | 409, unchanged | Pass |
| TC-26 | Confirmed → Cancelled | 200, status `cancelled` | 200, `cancelled` | Pass |
| TC-27 | Cancelled → Rejected (invalid) | 409, unchanged | 409, unchanged | Pass |
| TC-28 | Cancelled → Cancelled (invalid) | 409, unchanged | 409, unchanged | Pass |
| TC-29 | Seat released after cancellation, then rebooked | seat available → locked again | observed as expected | Pass |

---

## 7. Scenario-Based Testing (Task 7)

| Test Case ID | Scenario | Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TC-30 | Happy-path booking | register → login → search → book → admin confirms → view history | all six steps succeed; final status `confirmed` | all steps passed; booking confirmed | Pass |
| TC-31 | Rejection and rebooking | book → reject → seat freed → rebook → cancel rejected booking | rejection succeeds, seat freed, rebooking succeeds, cancel rejected → 409 | observed as expected | Pass |

Browser journey evidence: screenshots 01–09 and 12–15 in `reports/blackbox_screenshots/`.

---

## 8. Error Guessing (Task 8)

| Test Case ID | Heuristic / probe | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| TC-33 | `%` and `_` in `search` are not escaped | 0 movies (literal match) | all active movies returned | **Fail — DR-01** |
| TC-32 | duplicate e-mail in different letter case | 409, duplicate message | 409, same message | Pass |
| TC-34 | password ≠ confirm_password | 400, mismatch message | 400, same message | Pass |
| TC-35 | yesterday's showtime on a new movie | 400, future-showtime message | 400, same message | Pass |
| TC-36 | `PUT` changed showtime after a booking exists | 409, cannot-change message | 409, same message | Pass |
| TC-37 | `<script>alert(1)</script>` as name | stored/rendered inert, no alert | HTTP 201, literal text in UI, no alert | Pass |

The earlier `PATCH` 405 was a harness mistake, corrected to `PUT`; it is not a product defect.

---

## 9. Coverage summary (Task 9)

| Technique | Cases | Case IDs | Pass / Fail |
|---|---:|---|---|
| Equivalence Partitioning | 5 | TC-01…TC-05 | 5 / 0 |
| Boundary Value Analysis | 23 | TC-06…TC-18, TC-38…TC-47 | 23 / 0 |
| Decision Table Testing | 7 | TC-19…TC-23, TC-48…TC-49 | 7 / 0 |
| State Transition Testing | 6 | TC-24…TC-29 | 6 / 0 |
| Scenario-Based Testing | 2 | TC-30…TC-31 | 2 / 0 |
| Error Guessing | 6 | TC-32…TC-37 | 5 / 1 |
| **Total** | **49** | TC-01…TC-49 | **48 / 1** |

All six techniques have at least five cases and together cover all five target features.

---

## 10. Execution, results and handoff (Tasks 11–14)

| Item | Detail |
|---|---|
| Environment | Flask 3.0.3 / SQLite at `http://127.0.0.1:5000`; Python 3.12; Chrome 157 headless for UI evidence |
| Execution | 49 cases executed manually on 2026-11-28; expected/actual/status in `reports/blackbox_results.xlsx` |
| Result | 48 Pass, 1 Fail (98.0%) |
| Defect | DR-01 — unescaped `%` / `_` in `GET /api/movies?search=`; see `reports/defect_report.md` |
| Automation handoff | `docs/selenium_handoff.md`; **actually automated by Member 2: TC-01, TC-03, TC-04, TC-05, TC-13, TC-26** (verified in `reports/Member_2_Javed_Ali/Selenium_Report.md`); all other cases marked **No** in `tests/blackbox_test_cases.xlsx` |
