# CineBook — Defect Report

**Branch:** `testing/blackbox` · **Reporting member:** Member 1 · **Execution date:** 2026-11-28
**Build under test:** local Flask 3.0.3 / SQLite demo database, `http://127.0.0.1:5000`, main branch HEAD `b6f3474`.
**Related artefacts:** `tests/blackbox_test_cases.xlsx`, `reports/blackbox_results.xlsx`, `reports/blackbox_screenshots/`

## Summary

| Metric | Value |
|---|---|
| Test cases executed | 37 |
| Passed | 36 |
| Failed | 1 |
| Defects raised | **1 (DR-01)** |
| Defect status | Open — awaiting fix by the development owner |

---

## DR-01 — Search query does not escape SQL LIKE wildcard characters

| Field | Detail |
|---|---|
| **Severity** | Low–Medium (incorrect search results; no data loss or privilege escalation) |
| **Priority** | Medium |
| **Type** | Functional / input-validation defect |
| **Component** | `GET /api/movies` — public movie search (`search` query parameter) |
| **Found in** | TC-33 (Error Guessing); supplementary probe with `_` |
| **Status** | **Open** |
| **Reproducible** | Yes, 100% on a clean demo database |

### Steps to reproduce

1. Start the application and open `http://127.0.0.1:5000/api/movies` — note the 8 seeded movies; none of their titles contains `%` or `_`.
2. In the browser address bar or an API client, request:
   `GET http://127.0.0.1:5000/api/movies?search=%25` (the `%25` is URL-encoded `%`).
3. Observe the number of movies returned in the `data` array.
4. Repeat with `GET http://127.0.0.1:5000/api/movies?search=_` (a single underscore).
5. For comparison, request `search=Avengers` and `search=NoSuchMovieTitleXYZ`.

### Expected result

`search` is a literal substring filter on movie titles. Because no title contains a literal `%` or `_`, both requests in steps 2 and 4 should return an empty list (`"data": []`). A search such as `search=%25zzz` should also return no results.

### Actual result

- `search=%25` returned **all 10 active movies** present at execution time (8 seeded + 2 boundary-test listings).
- `search=_` also returned **all 10 active movies**.
- `search=%25zzz` returned 0 movies (the wildcard still behaved as a wildcard, but the trailing text filtered the set).
- Control searches behaved correctly: `search=Avengers` → 1 movie; `search=NoSuchMovieTitleXYZ` → 0 movies; `search=zootopia` → 1 movie (case-insensitive match works).

### Evidence

- `reports/blackbox_screenshots/10_defect_percent_wildcard_search.png` — full movie list returned for `search=%25`.
- `reports/blackbox_screenshots/11_defect_underscore_wildcard_search.png` — full movie list returned for `search=_`.
- `reports/blackbox_results.xlsx`, row TC-33 — expected/actual/status = Fail, linked to DR-01.

### Impact

A user (or API consumer) who searches for a title containing `%` or `_` gets unrelated results instead of an accurate match. In this application no sensitive customer data is exposed by the endpoint (public catalogue only), so the impact is limited to search accuracy and user trust. The browser UI is not affected in the same way because `static/app.js` filters the already-loaded catalogue client-side with `String.includes()`; the defect is observable through the documented REST API and any future client that uses the `search` parameter.

### Likely cause (not verified — for developer guidance)

The `search` value appears to be concatenated directly into a SQLAlchemy `ilike('%'+search+'%')` pattern. `%` and `_` are therefore interpreted as SQL wildcards rather than literal characters.

### Suggested fix

Escape `%`, `_` and the escape character itself in the user-supplied value and pass the escape character to `ilike`, e.g.:

```python
term = search.replace('\\', '\\\\').replace('%', '\\%').replace('_', '\\_')
query = query.filter(Movie.title.ilike('%' + term + '%', escape='\\'))
```

Alternatively, use a literal contains operator (e.g. `Movie.title.contains(search, autoescape=True)` case-insensitively) so the input is never parsed as a pattern. After the fix, add regression cases TC-33 and the `_` probe to the automated suite.

---

## Non-defects / false positives ruled out

| Observation | Conclusion |
|---|---|
| `PATCH /api/admin/movies/{id}` returned `405` during the first execution attempt. | Test-harness error: the documented method is `PUT`. The harness was corrected and the re-run case (TC-36) passed. Not a product defect. |
| Browser registration form blocked a 1-character name and a 7-character password before sending a request. | HTML5 client-side `minlength`; the API itself correctly rejects both (TC-06, TC-08). Expected behaviour. |
| Script-like text in the name field was stored verbatim. | Correct: the UI renders user data with `textContent`, so the text is inert. No XSS observed (TC-37). |
| Rejected/cancelled bookings cannot be confirmed, rejected again, or cancelled again. | Expected state-machine guards documented in the README (TC-25, TC-27, TC-28). |

---

## Defect distribution

| Technique | Cases | Defects |
|---|---:|---:|
| Equivalence Partitioning | 5 | 0 |
| Boundary Value Analysis | 13 | 0 |
| Decision Table Testing | 5 | 0 |
| State Transition Testing | 6 | 0 |
| Scenario-Based Testing | 2 | 0 |
| Error Guessing | 6 | 1 (DR-01) |
| **Total** | **37** | **1** |
