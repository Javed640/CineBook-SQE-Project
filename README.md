# CineBook — Cinema Ticket Reservation

A compact educational web application inspired by the supplied `dilawarjavaid/movie-reservation` project. This is a simplified replacement, not an in-place patch of its original database or API. It retains Python, Flask, Flask-SQLAlchemy, Flask-Bcrypt, SQLite and REST APIs, with HTML/CSS/JavaScript for the browser. It replaces JWT, Alembic migrations, Marshmallow and separate halls/showtimes with cookie sessions and one scheduled screening per movie listing to keep the SQE project manageable. No external services or online payments are required.

## Windows setup (PowerShell or CMD)

Extract this ZIP into a **new** folder, open `CineBook_Final` in VS Code and open its terminal. If an old Flask server is running, stop it with Ctrl+C first.

```powershell
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe run.py
```

Open http://127.0.0.1:5000 in Chrome. No migration, environment-file or seed commands are necessary. On first startup the application creates `instance/cinebook.db`, a local session secret, the admin account and eight movies with future screenings. Times are based on the local server clock. Restarting does not change show dates; an admin may edit an unbooked screening or add a new listing.

### Admin account (local demonstration only)

- Email: `admin@cinema.com`
- Password: `Admin@1234`

Customers create their own accounts using **Create account**, then sign in. Use an incognito window or a second browser profile to keep the customer and admin sessions open simultaneously. Do not expose this demonstration app or default credentials publicly.

## Functional requirements / business rules

These are the intended behavior of the supplied implementation, not observed test results.

- Registration: name 2–80 characters, unique email (case insensitive), password 8–64 characters (at most 72 UTF-8 bytes), confirmation must match. User accounts cannot self-register as admins.
- Customer: browse active movies, filter/search, view showtimes, choose seats, request bookings, view own history and cancel eligible bookings.
- Admin: add, edit and remove movie listings, set title/genre/description/price/showtime/poster, view booking requests, confirm or reject pending requests. Removal archives a listing rather than destroying its historical bookings. Existing pending bookings can still be reviewed. A listing with a booking cannot have its showtime changed; create a new listing for a new screening. New bookings are not allowed after a show starts. Admin cannot book as a customer.
- Each listing has 32 seats (A1–D8); book 1–6 distinct available seats at a time. Pending and confirmed bookings hold seats; rejected and cancelled bookings release them. No automatic expiration is implemented. A pending booking can be confirmed or rejected only once; customers may cancel their own pending or confirmed booking before showtime. Confirmation of a past screening is disallowed.
- Price: PKR 100–10,000 per seat, whole numbers. Total is determined on the server at booking time; later movie price edits do not alter existing totals. Confirmed value is booking value, not money received. Payment is outside the app (pay at cinema). No actual payment or refund system.
- Customer booking history is private. Admin can review all bookings. Public movie listings contain no customer details.
- The eight supplied posters are stored locally. New listings can select one of these, use a generic poster, or upload a custom JPG, PNG or WEBP poster (maximum 5 MB and 20 megapixels). Uploaded images are stored as resized JPEG files under `static/posters/uploads`. Editing a movie retains its uploaded poster unless changed. Unused uploaded images may remain on disk. The supplied banner is illustrative only; the advertised offer is not implemented. Poster rights remain with their respective owners; use for classroom demonstration and obtain permission before public redistribution.

## REST API reference

Except for the poster upload endpoint, mutation bodies that accept input use JSON (`Content-Type: application/json`). Responses use `{success, message, data}` on success and `{success, message}` on failure. Login establishes the Flask session cookie; keep the cookie in the same browser or API client for subsequent authenticated calls. The logout endpoint clears it. The following is endpoint documentation, not a prepared test collection.

| Method | Endpoint | Access | Input |
|---|---|---|---|
| GET | `/api/health` | Public | None |
| POST | `/api/auth/register` | Public | `name`, `email`, `password`, `confirm_password` |
| POST | `/api/auth/login` | Public | `email`, `password` |
| POST | `/api/auth/logout` | Any | None |
| GET | `/api/auth/me` | Signed in | None |
| GET | `/api/movies` | Public | Optional `search`, `genre` query parameters |
| GET | `/api/movies/{id}/seats` | Signed in | Movie ID |
| POST | `/api/reservations` | Customer | `movie_id` (integer), `seats` (list of seat labels) |
| GET | `/api/reservations/my` | Signed in | None |
| DELETE | `/api/reservations/{id}` | Booking owner | Booking ID |
| GET | `/api/admin/movies` | Admin | None |
| POST | `/api/admin/posters` | Admin | Multipart form-data, field `poster` (image); returns poster key |
| POST | `/api/admin/movies` | Admin | `title`, `genre`, `description`, `poster`, `price` (integer), `showtime` (local ISO datetime) |
| PUT | `/api/admin/movies/{id}` | Admin | Same fields as add movie |
| DELETE | `/api/admin/movies/{id}` | Admin | Movie ID |
| GET | `/api/admin/reservations` | Admin | None |
| PATCH | `/api/admin/reservations/{id}` | Admin | `status`: `confirmed` or `rejected` |

Available genres: Action, Animation, Adventure, Comedy, Drama, Sci-Fi, Thriller, Other. Poster keys are the eight filenames without `.jpg` in `static/posters`, or `default`, or the uploaded poster key returned by the poster endpoint.

## Source structure

- `app.py`: database models, authentication, business logic and REST endpoints.
- `run.py`: local server entry point.
- `templates/`: login/registration, movie catalogue, customer tickets and admin pages.
- `static/`: CSS, JavaScript and local posters.
- `instance/`: generated automatically, ignored by Git.

## Scope for SQE Assignment 3

The application is supplied without test cases, test execution results, CFG diagrams, Selenium scripts, Postman collections, JMeter plans, defect reports or final assignment report. These remain the group's work. No deliberate defects have been introduced. Formal testing has not been performed; a two-day test effort is a goal, not a guarantee. The repository is ready to initialize with Git; actual contributions and pull requests must be made by group members.

## Reset local demo data

Only if you intend to delete all local accounts (except the re-created admin), movie changes and bookings: stop the server, back up `instance/cinebook.db`, delete it, then run the server again. Do not reset during evidence collection. The seed data is intended for local demonstration. This project is not production-ready and has not been independently security reviewed.

## Catalogue prices

Initial example prices (PKR per seat): Brave New World 850; Civil War 750; Infinity War 950; Kung Fu Panda 3 600; Zootopia 650; Rise of the Guardians 600; The Incredibles 650; Rango 550. Admin can change them. Existing databases retain their saved prices.

## Member 2 - White-Box and Selenium Testing

### Tester Information

- Member: Javed Ali
- Branch: testing/whitebox-selenium
- Application: CineBook

### White-Box Testing

Selected function: booking_error()

- Cyclomatic complexity: 7
- Independent basis paths: 7
- Total test cases: 12
- Passed: 12
- Function statement coverage: 100%
- Function branch coverage: 100%

Install White-Box testing dependencies:

```bash
python -m pip install pytest pytest-cov
```

Run White-Box tests:

```bash
python -m pytest tests/whitebox/test_whitebox.py -v
```

### Selenium Automation Testing

Tools:

- Selenium WebDriver
- JavaScript
- Node.js
- Google Chrome

Automated test cases:

| Test ID | Scenario | Result |
|---|---|---|
| TC-03 | Valid Login | PASS |
| TC-04 | Invalid Login | PASS |
| Additional | Existing Movie Search | PASS |
| TC-05 | Non-Existing Movie Search | PASS |
| TC-01 | Valid Registration | PASS |
| TC-13 | Book Six Seats | PASS |
| TC-26 | Cancel Confirmed Booking | PASS |

Total automated test cases: 7

### Running Selenium Tests

Start the Flask application in a separate terminal:

```bash
python run.py
```

Install Selenium dependencies:

```bash
cd tests/selenium
npm ci
```

Use an existing customer test account with the email
selenium.test@javed.com.

Configure test credentials in PowerShell:

```powershell
$env:CINEBOOK_TEST_PASSWORD = (New-Object System.Net.NetworkCredential("", (Read-Host "Customer password" -AsSecureString))).Password
$env:CINEBOOK_ADMIN_EMAIL = Read-Host "Admin email"
$env:CINEBOOK_ADMIN_PASSWORD = (New-Object System.Net.NetworkCredential("", (Read-Host "Admin password" -AsSecureString))).Password
```

Run all Selenium tests:

```bash
npm test
```

The cancellation test automatically creates a booking,
confirms it through the admin panel and cancels it
through the customer account.

Run tests using a test database with available future
movie showtimes and sufficient available seats.
Registration and booking tests create test data.

### Testing Reports

- [White-Box Testing Report](reports/Member_2_Javed_Ali/Whitebox_Report.md)
- [Selenium Testing Report](reports/Member_2_Javed_Ali/Selenium_Report.md)
- [Control Flow Graph](reports/Member_2_Javed_Ali/04_control_flow_graph.drawio)
- [Coverage Results](reports/whitebox_coverage.json)

