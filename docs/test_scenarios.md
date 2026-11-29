# CineBook — Black-Box Test Scenarios

**Project:** CineBook — Cinema Ticket Reservation
**Branch:** `testing/blackbox`
**Prepared by:** Member 1 — Black-Box Testing & Defect Reporting
**Date:** 2026-11-28
**Source of expected behaviour:** `README.md` (Functional requirements / business rules and REST API reference), `templates/` and `static/app.js` (interface behaviour). The application code was studied but not modified.

A **test scenario** is a high-level, end-user-oriented situation that describes *what* is tested. Each scenario below is realised by one or more atomic test cases in `tests/blackbox_test_cases.xlsx`.

---

## S-01 — New customer creates an account

| Field | Detail |
|---|---|
| **Actor** | Visitor (prospective customer) |
| **Objective** | Verify that a visitor can self-register as a customer and that input validation enforces the documented rules. |
| **Preconditions** | Application running at `http://127.0.0.1:5000`; e-mail used for the test is not yet registered. |
| **Input data** | Valid: name `Black Box Customer`, email `customer_<ts>@example.com`, password `Test@1234`. Invalid partitions: 1-character name, 7-character password, malformed email, mismatched confirmation, duplicate email in different letter case. |
| **Steps** | 1. Open `/` and select **Create account**. 2. Fill name, email, password and confirmation. 3. Submit the form (or call `POST /api/auth/register`). 4. Observe the response and message. |
| **Expected result** | Valid data → `201` with “Account created. Please log in.” Invalid data → `400` (or `409` for duplicates) with the matching validation message. No account is ever created with `is_admin = true`. |
| **Postconditions** | Valid case: one new customer row exists; user is *not* signed in yet. |
| **Techniques / TCs** | Equivalence Partitioning, Boundary Value Analysis, Error Guessing — TC-01, TC-02, TC-06…TC-09, TC-32, TC-34, TC-37; supplementary boundaries TC-38…TC-41, TC-46, TC-47 |
| **Evidence** | `reports/blackbox_screenshots/02_registration_validation_error.png`, `03_registration_success.png` |

## S-02 — Customer signs in and finds a movie

| Field | Detail |
|---|---|
| **Actor** | Registered customer |
| **Objective** | Verify authentication and the catalogue search/filter features. |
| **Preconditions** | At least one customer account and eight active seeded movies exist. |
| **Input data** | Correct / incorrect password; search term `Zootopia`; non-matching term `NoSuchMovieTitleXYZ`; special characters `%` and `_`. |
| **Steps** | 1. Open `/`, enter e-mail and password, submit. 2. On `/movies`, type a search term or choose a genre. 3. Inspect the movie grid or call `GET /api/movies?search=…`. |
| **Expected result** | Correct password → `200` and redirect to `/movies`. Wrong password → `401` “Invalid email or password.” Search returns only titles containing the **literal** search text; a non-matching term returns an empty list. |
| **Postconditions** | Session cookie is set for the correct-login case only. |
| **Techniques / TCs** | Equivalence Partitioning, Error Guessing — TC-03, TC-04, TC-05, TC-33 |
| **Evidence** | `04_movie_catalogue.png`, `05_search_filter_result.png`, `10_defect_percent_wildcard_search.png` |

## S-03 — Customer reserves seats for an upcoming show

| Field | Detail |
|---|---|
| **Actor** | Signed-in customer |
| **Objective** | Verify seat selection limits, total-price calculation and seat locking. |
| **Preconditions** | Customer is signed in; target movie is active with a future showtime; chosen seats are currently available. |
| **Input data** | `movie_id` (integer) and `seats` list; boundary counts 0, 1, 6, 7; duplicate labels; already-locked labels. |
| **Steps** | 1. Click **Book now** on a bookable card. 2. Choose seats in the dialog. 3. Submit. 4. Re-open the seat map and attempt to book the same seat again. Also try a non-integer `movie_id` and an unknown `movie_id`. |
| **Expected result** | 1–6 distinct available seats → `201` pending reservation with `total_price = price × seat_count`. 0 or 7 seats → `400`; duplicates → `400`; locked seats → `409`. Pending and confirmed bookings keep seats unavailable. |
| **Postconditions** | A pending reservation exists; selected seats are locked for every other booking attempt. |
| **Techniques / TCs** | Boundary Value Analysis, Decision Table Testing — TC-10…TC-13, TC-19…TC-22; supplementary TC-43 (5 seats) and Rule R3 cases TC-48, TC-49 |
| **Evidence** | `06_seat_selection_dialog.png`, `07_booking_submitted_pending.png` |

## S-04 — Admin reviews and confirms a pending booking

| Field | Detail |
|---|---|
| **Actor** | Administrator (`admin@cinema.com`) |
| **Objective** | Verify the pending → confirmed transition and the admin-only guard. |
| **Preconditions** | A pending customer booking exists for a show that has not started; admin is signed in. |
| **Input data** | `PATCH /api/admin/reservations/{id}` with `{"status":"confirmed"}`. |
| **Steps** | 1. Sign in as admin and open **Booking requests**. 2. Locate the pending booking. 3. Click **Confirm**. 4. Try to confirm the same booking a second time. 5. Check customer history. |
| **Expected result** | First request → `200` with status `confirmed`. Second request → `409` “Only pending bookings can be reviewed.” Customer sees the updated status in `/bookings`. Confirmed value is calculated from the stored booking total. |
| **Postconditions** | Booking status is `confirmed`; seats remain locked; confirmation cannot be repeated. |
| **Techniques / TCs** | State Transition Testing, Decision Table Testing — TC-19, TC-23…TC-25, TC-30 |
| **Evidence** | `08_admin_pending_requests.png`, `09_admin_confirmed_booking.png` |

## S-05 — Admin rejects a pending booking

| Field | Detail |
|---|---|
| **Actor** | Administrator |
| **Objective** | Verify the pending → rejected transition and that rejection releases the held seats. |
| **Preconditions** | A pending booking exists for a future show. |
| **Input data** | `PATCH /api/admin/reservations/{id}` with `{"status":"rejected"}`. |
| **Steps** | 1. Reject the pending booking. 2. Call `GET /api/movies/{id}/seats` and inspect the previously held seat. 3. Attempt to cancel the rejected booking. |
| **Expected result** | Rejection → `200` with status `rejected`; seat becomes available again; cancelling a rejected booking → `409`. A rejected booking cannot be reviewed a second time. |
| **Postconditions** | Booking is terminal; seat is free for rebooking. |
| **Techniques / TCs** | State Transition Testing, Scenario-Based Testing — TC-27, TC-31 |
| **Evidence** | `reports/blackbox_results.xlsx` (TC-27, TC-31) |

## S-06 — Customer cancels an eligible booking

| Field | Detail |
|---|---|
| **Actor** | Customer (booking owner) |
| **Objective** | Verify confirmed/pending → cancelled transitions, ownership rules and seat release. |
| **Preconditions** | Customer owns a pending or confirmed booking whose showtime is in the future. |
| **Input data** | `DELETE /api/reservations/{id}` with the owner's session; repeat the same call. |
| **Steps** | 1. Open `/bookings` and click **Cancel booking** on an eligible ticket. 2. Confirm the browser dialog. 3. Check the seat map. 4. Repeat the cancellation request. |
| **Expected result** | First call → `200` with status `cancelled`; seat becomes available; second call → `409` “This booking cannot be cancelled.” A customer cannot cancel another user's booking (`404`). |
| **Postconditions** | Booking is terminal; seat released. |
| **Techniques / TCs** | State Transition Testing — TC-26, TC-28, TC-29 |
| **Evidence** | `reports/blackbox_results.xlsx` (TC-26…TC-29) |

## S-07 — Admin manages the movie catalogue

| Field | Detail |
|---|---|
| **Actor** | Administrator |
| **Objective** | Verify add / edit / remove rules, including price, description and showtime boundaries. |
| **Preconditions** | Admin is signed in. |
| **Input data** | Prices 99, 100, 10000, 10001; description lengths 500/501; past showtime; changed showtime after a booking exists; invalid genre; non-integer price. |
| **Steps** | 1. Open the **Movie catalogue** tab and use **Add movie**. 2. Submit each boundary value. 3. Edit a movie that already has a booking via `PUT /api/admin/movies/{id}` and change its showtime. 4. Remove a movie and verify it is archived, not deleted. |
| **Expected result** | Only price 100–10,000, description ≤ 500 chars and future showtimes are accepted; changing a showtime after a booking exists → `409`; removal sets `active = false` and preserves historical bookings. |
| **Postconditions** | Valid listings added; invalid input rejected without creating a movie. |
| **Techniques / TCs** | Boundary Value Analysis, Error Guessing — TC-14…TC-18, TC-35, TC-36; supplementary TC-42, TC-44, TC-45 |
| **Evidence** | `reports/blackbox_results.xlsx` (TC-14…TC-18, TC-35, TC-36) |

## S-08 — Unauthorised or malformed requests are rejected

| Field | Detail |
|---|---|
| **Actor** | Anonymous visitor / customer |
| **Objective** | Verify role and authentication guards on protected endpoints and malformed payload handling. |
| **Preconditions** | No session for the anonymous attempts; customer and admin sessions available for role checks. |
| **Input data** | Requests to `/api/reservations`, `/api/admin/reservations`, `/api/auth/me`, unknown movie/booking IDs, non-JSON bodies. |
| **Steps** | 1. Call each protected endpoint with the wrong role or no session. 2. Call endpoints with missing/non-existent resources. 3. Submit a non-JSON body. |
| **Expected result** | `401` when not signed in, `403` for wrong role, `404` for missing resources, `415` for non-JSON bodies — each with the documented message. |
| **Postconditions** | No state change from rejected requests. |
| **Techniques / TCs** | Decision Table Testing, Error Guessing — TC-19, TC-20, TC-23 |
| **Evidence** | `reports/blackbox_results.xlsx` (TC-19, TC-20, TC-23) |

## S-09 — Search input containing SQL LIKE wildcards *(defect scenario)*

| Field | Detail |
|---|---|
| **Actor** | Any visitor using the public search API |
| **Objective** | Check that user-supplied search text is treated as a literal substring, not as a query wildcard. |
| **Preconditions** | Several active movies exist; none of their titles contains `%` or `_`. |
| **Input data** | `GET /api/movies?search=%25` (encoded `%`) and `?search=_`. |
| **Steps** | 1. Call the endpoint with a literal `%`. 2. Call it with a single `_`. 3. Compare the number of results with a title that really contains the character. |
| **Expected result** | Both searches should return **0 movies** because no title contains those literal characters. |
| **Actual result** | Both searches returned **all active movies** (10 at execution time) — see defect **DR-01**. |
| **Techniques / TCs** | Error Guessing — TC-33 (plus supplementary probes) |
| **Evidence** | `reports/blackbox_screenshots/10_defect_percent_wildcard_search.png`, `11_defect_underscore_wildcard_search.png` |

---

## Scenario-to-technique traceability

| Scenario | EP | BVA | Decision Table | State Transition | Scenario-Based | Error Guessing |
|---|:--:|:--:|:--:|:--:|:--:|:--:|
| S-01 Registration | ✓ | ✓ | | | | ✓ |
| S-02 Login & search | ✓ | | | | | ✓ |
| S-03 Seat reservation | | ✓ | ✓ | | | |
| S-04 Admin confirmation | | | ✓ | ✓ | ✓ | |
| S-05 Admin rejection | | | | ✓ | ✓ | |
| S-06 Customer cancellation | | | | ✓ | ✓ | |
| S-07 Catalogue management | | ✓ | | | | ✓ |
| S-08 Access control | | | ✓ | | | ✓ |
| S-09 Wildcard search | | | | | | ✓ |

## Supplementary cases added after review (TC-38 … TC-49)

These 12 cases were added to close the gaps identified in review. All passed.

| Case(s) | Scenario | Gap closed |
|---|---|---|
| TC-38, TC-39 | S-01 Registration | Name upper boundary: 80 valid / 81 rejected |
| TC-40, TC-41 | S-01 Registration | Password upper boundary: 64 valid / 65 rejected |
| TC-46, TC-47 | S-01 Registration | Documented 72-byte UTF-8 password boundary: 72 valid / 73 rejected |
| TC-42 | S-07 Catalogue management | Description upper boundary: 500 valid (501 already covered by TC-18) |
| TC-43 | S-03 Seat reservation | Seat-count interior boundary: 5 seats valid |
| TC-44, TC-45 | S-07 Catalogue management | Price interior boundaries: 101 and 9,999 valid |
| TC-48, TC-49 | S-03 Seat reservation | Decision Table **Rule R3** — invalid/unknown `movie_id` must be rejected (`400`/`404`) |

> **Note on invalid transitions:** in S-04…S-06 an invalid transition (for example confirming an already confirmed booking, or re-cancelling a cancelled one) returns `409` and leaves the booking in its **existing** state; it never advances to another state.
