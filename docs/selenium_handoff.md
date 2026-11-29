# Selenium Automation Handoff — Member 1 → Member 2

**Branch:** `testing/blackbox` · **Prepared:** 2026-11-28 · **Source suite:** `tests/blackbox_test_cases.xlsx` (49 cases after review)

> **Actual automation (verified):** Member 2 automated only **TC-01, TC-03, TC-04, TC-05, TC-13 and TC-26**, as recorded in `reports/Member_2_Javed_Ali/Selenium_Report.md` (branch `testing/whitebox-selenium`). Those six are marked `Yes` in the workbook; every other case is marked `No`. The table below remains the original handoff recommendation.

This document fulfils task 14: *share selected test cases with Member 2 for Selenium automation*. The full manual suite remains the authoritative specification; the cases below are the subset judged stable, repeatable and valuable to automate in the browser.

## Selection criteria

A case was selected for automation when it:
- has a deterministic UI path with stable element IDs (see `templates/*.html`),
- is repeated often enough to benefit from regression automation,
- exercises a user-visible outcome (message, status badge, redirect, count), and
- can use unique generated test data without depending on other cases.

Cases blocked by HTML5 client-side validation, cases with no UI path (pure API guards), and the wildcard defect (UI filters client-side) are **not** in the Selenium scope; they belong in Member 2's API/Postman work.

## Selected cases

| TC | Scenario (from test-case sheet) | Key locators / steps | Assertion for the script |
|---|---|---|---|
| TC-01 | Valid registration | `#register-tab`, `#register-name`, `#register-email`, `#register-password`, `#confirm-password`, `#register-form button[type=submit]` | `#auth-message` contains “Account created”; form switches back to sign-in |
| TC-03 | Valid login (customer) | `#login-email`, `#login-password`, `#login-form button[type=submit]` | URL contains `/movies`; `#movie-grid .movie-card` count > 0 |
| TC-04 | Invalid login | fill wrong password, submit | `#auth-message` = “Invalid email or password.”; URL stays `/` |
| TC-05 | Search with no match | `#search` send keys `NoSuchMovieTitleXYZ` | `#movie-count` = `0`; `#movie-grid` shows “No movies match your search.” |
| TC-07 | Minimum-length name (2 chars) | register with name `Al` | `#auth-message` contains “Account created” |
| TC-09 | Minimum-length password (8 chars) | register with password `Abcde1!2` | `#auth-message` contains “Account created” |
| TC-12 | Book one seat | open first `.movie-card button.primary`, click `#seat-grid button.seat[data-seat="A1"]`, `#submit-booking` | redirects to `/bookings`; ticket contains “Pending” |
| TC-13 | Book six seats | select six enabled `.seat` buttons in the booking dialog | `#selected-seats` lists six labels; total = `price × 6`; booking created |
| TC-15 / TC-16 | Valid price boundaries (100 / 10000) | admin → `#catalogue-tab` → `#add-movie` → `#movie-price` | `#toast` = “Movie saved.”; new price shown in `#admin-movie-list` |
| TC-24 | Confirm pending booking | admin → `#requests-tab` → first `button` with text “Confirm” in `#admin-booking-list` | row status becomes `Confirmed`; `#stat-confirmed` increments |
| TC-26 | Cancel confirmed booking | customer → `/bookings` → “Cancel booking” → accept JS confirm | ticket status becomes `Cancelled`; toast “Booking cancelled.” |
| TC-29 | Seat released after cancellation | after TC-26, reopen booking dialog for the same movie | previously held seat button is no longer `disabled` |
| TC-30 | Full happy-path journey | register → login → search → book → admin confirm → customer history | end state: `#booking-list` shows `Confirmed` for the same booking ID |
| TC-31 | Rejection and rebooking journey | admin rejects (`button` “Reject”), then customer rebooks the released seat | rejection toast; seat re-enabled; new booking is `Pending` |
| TC-32 | Duplicate e-mail different case | register using an existing e-mail in upper case | `#auth-message` = “Email already registered.” |
| TC-34 | Mismatched password confirmation | confirm field different from password | `#auth-message` = “Passwords do not match.” |
| TC-36 | Showtime change blocked after booking | edit a booked movie via `#edit` → `#movie-showtime` → save (UI issues `PUT /api/admin/movies/{id}`) | `#movie-form-error` = “Cannot change showtime after a booking exists…” |
| TC-37 | Script-like text in name | register with `<script>alert(1)</script>` as name | account created; no alert dialog; name rendered as plain text |
| TC-42 | Description upper boundary (500 chars) | admin add movie, fill `#movie-description` with 500 characters | `#toast` = “Movie saved.” |
| TC-43 | Five-seat booking | select five enabled `.seat` buttons in the booking dialog | `#selected-seats` lists five labels; booking created |

**Recommended automation count:** 21 cases (the TC-15/TC-16 pair counts as two).

## Test-data and environment notes for Member 2

1. Use a unique timestamp in every generated e-mail (e.g. `selenium_<epoch>@example.com`) so scripts are re-runnable.
2. Use two separate browser contexts (or incognito windows) for customer and admin sessions — cookies are session-based and the app redirects by role.
3. Seed state is available from `README.md`: admin `admin@cinema.com` / `Admin@1234`, eight movies, seats `A1`–`D8`, 32 seats per listing.
4. Do **not** reset `instance/cinebook.db` while evidence from the manual run is being reviewed; use a copied database for automation if isolation is required.
5. Wait conditions: the UI is JavaScript-driven — prefer `WebDriverWait` on `#auth-message`, `#movie-count`, `.ticket`, status badges and toasts rather than fixed sleeps.
6. The UI's search box filters client-side (`String.includes`); end-to-end search scripts will not reproduce DR-01. Keep the `%` / `_` checks in the API suite.

## Explicitly out of Selenium scope

| Case(s) | Reason |
|---|---|
| TC-02, TC-06, TC-08, TC-14, TC-17, TC-18, TC-35, TC-39, TC-41 | HTML5 `type=email` / `minlength` / `maxlength` / `min` / `max` / `datetime-local` constraints block these inputs in the browser; validation is still verified through the API. |
| TC-10, TC-11, TC-19, TC-20, TC-21, TC-22, TC-23, TC-25, TC-27, TC-28, TC-48, TC-49 | No reachable UI path (disabled submit, 6-seat cap, disabled seats, no guest/admin booking page, button disappears after review, movie_id is not user-supplied in the UI) — verify via API/Postman. |
| TC-33 | Browser search is client-side; the defect exists only in `GET /api/movies?search=`. Automate as an API regression check. |
| TC-38, TC-40, TC-44, TC-45, TC-46, TC-47 | Supplementary positive boundaries are valid but add little UI regression value; keep as API smoke checks. |

## Definition of done for Member 2

- Scripts stored under `tests/selenium/` on the `testing/selenium` branch, one script per scenario group.
- Each script references its TC ID from `tests/blackbox_test_cases.xlsx` in a comment or test name.
- A short run log (or screenshot folder) is attached to the automation pull request with Pass/Fail per case.
