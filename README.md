# CineBook — Cinema Ticket Reservation

CineBook is a web application for booking cinema tickets. It was adapted from an existing open-source project for SE3002 — Software Quality Engineering, Assignment 3, under the instructions of Madam Sara Rehmat. The group improved the UI, made technical fixes and tested the main features using different testing techniques.

- Original project: [CineReserve](https://github.com/Nandeshb/CineReserve)
- Group repository: [CineBook-SQE-Project](https://github.com/Javed640/CineBook-SQE-Project)

## 1. Team Contributions

| Member | Roll Number | Assigned Tasks |
|---|---|---|
| Khalid Khan | 24p3004 | Task 1: Black-Box Testing; Task 3: Test Execution and Defect Reporting |
| Javed Ali | 24p3074 | Task 2: White-Box Testing; Task 4: Selenium Automation |
| Saad Ahmed |24p3009 | Task 5: Postman API Testing; Task 6: JMeter Performance Testing |
| All members | — | Task 7: Git and GitHub Collaboration; Task 8: Final Testing Summary |

## 2. Project Setup

### Requirements

- Python 3 and pip
- Git (optional, for cloning and collaboration)
- Node.js 22 or later, npm and Google Chrome (for Selenium)
- Postman (for API testing)
- Apache JMeter with its required Java runtime (for performance testing)

### Run on Windows

Clone the repository or extract its ZIP file. Open PowerShell in the project folder:

```powershell
git clone https://github.com/Javed640/CineBook-SQE-Project.git
cd CineBook-SQE-Project
```

If you already have the project, skip the clone commands and open its folder directly. Create the virtual environment and install dependencies:

```powershell
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe run.py
```

Open http://127.0.0.1:5000 in your browser. Keep the Flask server running in a separate terminal while performing browser, API and performance tests. If the environment is already installed, run only the last command to restart the server.

### Demo Admin Account

- Email: `admin@cinema.com`
- Password: `Admin@1234`

These credentials are for the local educational demo only. Do not use them in production.

## 3. Application Features and Business Rules

- Customers can register, log in, browse and search movies, select seats, book tickets, view booking history and cancel eligible bookings.
- Admins can add, update and archive movies, manage prices and showtimes, and confirm or reject pending reservations.
- Registration requires a name of 2–80 characters, a valid unique email (case insensitive), and a matching password confirmation. Passwords must be 8–64 characters and at most 72 UTF-8 bytes.
- Only signed-in customers can book 1–6 distinct, available seats for an active movie with a future showtime. The total is the ticket price multiplied by the number of seats.
- Pending and confirmed bookings hold seats. Rejected and cancelled bookings release seats. Only pending bookings can be reviewed by the admin. Customers can cancel their own pending or confirmed bookings before showtime.
- Movie prices must be whole numbers from PKR 100 to 10,000. Titles must be 1–120 characters, descriptions at most 500 characters, and new showtimes must be in the future. A movie's showtime cannot be changed after a booking exists.
- Movie search is intended to match titles by literal substring. A known API wildcard defect is documented below.

Initial demo ticket prices (PKR per seat): Brave New World 850; Civil War 750; Infinity War 950; Kung Fu Panda 3 600; Zootopia 650; Rise of the Guardians 600; The Incredibles 650; Rango 550. Admins can update prices; existing databases retain saved values.

## 4. Member 1 — Black-Box Testing and Defect Reporting

**Tester:** Khalid Khan | **Branch:** `testing/blackbox`

Nine test scenarios and 49 test cases were designed and executed. The tests cover all six required black-box techniques.

| Technique | Total | Passed | Failed |
|---|---:|---:|---:|
| Equivalence Partitioning | 5 | 5 | 0 |
| Boundary Value Analysis | 23 | 23 | 0 |
| Decision Table Testing | 7 | 7 | 0 |
| State Transition Testing | 6 | 6 | 0 |
| Scenario-Based Testing | 2 | 2 | 0 |
| Error Guessing | 6 | 5 | 1 |
| **Total** | **49** | **48** | **1** |

### Running Black-Box Tests

1. Start the Flask application using the setup instructions.
2. Open the test case workbook and prepare the required test data and preconditions.
3. Execute the cases using the browser or an API client, as specified in each test case. Some invalid inputs must be tested through the API because the UI blocks them.
4. Compare the actual results with the expected results and record Pass/Fail in the execution workbook.
5. Record any defects with reproduction steps and screenshots.

### Reports and Evidence

- [Test scenarios](docs/test_scenarios.md)
- [Black-Box analysis and technique tables](docs/blackbox_analysis.md)
- [Test cases workbook](tests/blackbox_test_cases.xlsx)
- [Test execution results](reports/blackbox_results.xlsx)
- [Defect report](reports/defect_report.md)
- [Black-Box screenshots](reports/blackbox_screenshots/)
- [Selenium handoff](docs/selenium_handoff.md)

**Known defect DR-01 (TC-33):** Searching the movie API with `%` or `_` returns unintended movies because SQL LIKE wildcard characters are not escaped. The defect remains open in the recorded results. See the defect report for details.

## 5. Member 2 — White-Box Testing and Selenium Automation

**Tester:** Javed Ali | **Branch:** `testing/whitebox-selenium`

### White-Box Testing

Selected function: `booking_error()` in `app.py`. It checks movie availability, showtime, seat count, seat validity, duplicate seats and unavailable seats.

| Metric | Result |
|---|---|
| Decision-level CFG nodes | 15 |
| Decision-level CFG edges | 20 |
| Main decisions | 6 |
| Cyclomatic complexity | V(G) = 20 - 15 + 2 = 7 |
| Independent basis paths (decision-level CFG) | 7 |
| Tests executed | 12 |
| Passed / Failed | 12 / 0 |
| Selected function statement coverage | 100% |
| Selected function measured branch coverage | 100% |

An expanded short-circuit CFG is also discussed in the report. The coverage values above apply to the selected function, not the entire application.

### Running White-Box Tests

From the project root in PowerShell:

```powershell
.\venv\Scripts\python.exe -m pip install pytest pytest-cov
.\venv\Scripts\python.exe -m pytest tests/whitebox/test_whitebox.py -v
```

To measure coverage of `app.py`:

```powershell
.\venv\Scripts\python.exe -m pytest tests/whitebox/test_whitebox.py --cov=app --cov-branch --cov-report=term-missing --cov-report=json
```

This command reports whole-file coverage as well. Refer to the White-Box report for the selected function's coverage analysis. The white-box tests do not need a running web server.

### Selenium Automation

Selenium WebDriver with JavaScript was used for browser navigation, element interaction, explicit waits, assertions and screenshot evidence.

| Black-Box Test ID | Scenario | Result |
|---|---|---|
| TC-01 | Valid registration | PASS |
| TC-03 | Valid login | PASS |
| TC-04 | Invalid login | PASS |
| TC-05 | Non-existing movie search | PASS |
| TC-13 | Book six seats | PASS |
| TC-26 | Cancel confirmed booking | PASS |
| SEL-EX01 (additional) | Existing movie search | PASS |
| **Total** | **7 automated tests (6 linked + 1 additional)** | **7 PASS** |

### Running Selenium Tests

1. Start the Flask server from the project root in a separate terminal.
2. Register a customer account with email `selenium.test@javed.com` and a valid test password if it does not already exist.
3. Ensure Chrome is installed, Zootopia is in the catalogue, and bookable movies have future showtimes and sufficient free seats.
4. In a second PowerShell terminal, open the project root and run:

```powershell
cd tests/selenium
npm ci
$env:CINEBOOK_TEST_PASSWORD = (New-Object System.Net.NetworkCredential('', (Read-Host 'Customer password' -AsSecureString))).Password
$env:CINEBOOK_ADMIN_EMAIL = 'admin@cinema.com'
$env:CINEBOOK_ADMIN_PASSWORD = (New-Object System.Net.NetworkCredential('', (Read-Host 'Admin password' -AsSecureString))).Password
npm test
```

Use the demo admin password when prompted. The cancellation script creates a booking, confirms it using an admin session and cancels it using the customer account. Registration and booking tests create data, so use a disposable test database and make sure enough seats remain before repeating tests.

### Reports and Evidence

- [White-Box report](reports/Member_2_Javed_Ali/Whitebox_Report.md)
- [Control Flow Graph (Draw.io)](reports/Member_2_Javed_Ali/04_control_flow_graph.drawio)
- [White-Box test script](tests/whitebox/test_whitebox.py)
- [Coverage results](reports/whitebox_coverage.json)
- [Selenium report](reports/Member_2_Javed_Ali/Selenium_Report.md)
- [Selenium JavaScript scripts](tests/selenium/)
- [White-Box and Selenium screenshots](reports/Member_2_Javed_Ali/screenshots/)

## 6. Member 3 — Postman API Testing and JMeter Performance Testing

**Tester:** Saad Ahmed

### REST API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Application health |
| GET | `/api/movies` | Movie list and search |
| POST | `/api/auth/register` | Register customer |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Current user |
| GET | `/api/movies/<movie_id>/seats` | Seat availability |
| POST | `/api/reservations` | Create booking |
| GET | `/api/reservations/my` | Customer bookings |
| DELETE | `/api/reservations/<rid>` | Cancel booking |
| GET / POST | `/api/admin/movies` | List or add movies |
| PUT / DELETE | `/api/admin/movies/<mid>` | Update or archive movie |
| GET | `/api/admin/reservations` | List reservations |
| PATCH | `/api/admin/reservations/<rid>` | Confirm or reject booking |

See [API documentation](docs/api_endpoints.md) for details.

### Postman API Testing

Eight requests covering GET, POST, PUT and DELETE were tested. The recorded results show all eight passed, including HTTP status checks and response validation. Invalid login correctly returned HTTP 401.

| Test ID | Scenario | Expected HTTP Status | Result |
|---|---|---:|---|
| API-01 | Health check | 200 | PASS |
| API-02 | List movies | 200 | PASS |
| API-03 | Valid admin login | 200 | PASS |
| API-04 | Invalid password | 401 | PASS |
| API-05 | Admin movie list | 200 | PASS |
| API-06 | Create test movie | 201 | PASS |
| API-07 | Update test movie | 200 | PASS |
| API-08 | Archive test movie | 200 | PASS |

### Running Postman Tests

1. Start Flask and open Postman.
2. Import `tests/postman/CineBook_Postman_Collection.json`.
3. Create and select a local Postman environment so the scripts can save `futureShowtime` and `testMovieId`. Set `baseUrl` to `http://127.0.0.1:5000` if needed.
4. Run the requests in order. Keep the Flask session cookie for protected admin requests. If the admin session is no longer valid, run the valid admin login again.
5. Review response codes and assertions. The create-movie request saves the ID for the update and archive requests.

### JMeter Performance Testing

The local `GET /api/movies` endpoint was tested with 5 and 20 virtual users. Both plans use a 5-second ramp-up and 10 loops per user.

| Metric | 5 Users | 20 Users |
|---|---:|---:|
| Total requests | 50 | 200 |
| Average response time | 12 ms | 4 ms |
| Median response time | 8 ms | 4 ms |
| 90th percentile | 11 ms | 6 ms |
| 95th percentile | 11 ms | 6 ms |
| 99th percentile | 89 ms | 8 ms |
| Minimum response time | 6 ms | 2 ms |
| Maximum response time | 89 ms | 38 ms |
| Error rate | 0% | 0% |
| Throughput | 12.53 req/sec | 42.56 req/sec |

Both recorded tests completed without request failures. Throughput increased in the 20-user run. These short local tests do not establish maximum capacity or prove that higher load always improves response time.

### Running JMeter Tests

1. Start Flask and open Apache JMeter.
2. Open `tests/jmeter/CineBook_Performance_Test.jmx` for 5 users or `tests/jmeter/CineBook_20_Users.jmx` for 20 users.
3. Confirm the target is the local server, clear old listener results and run the selected plan.
4. Review the Aggregate Report and export fresh results to a separate CSV file.
5. Repeat with the other plan and compare average response time, throughput and error rate. Keep relevant test conditions consistent.

Run load tests only against local or explicitly authorized applications.

### Reports and Evidence

- [Postman collection](tests/postman/CineBook_Postman_Collection.json)
- [Postman results](reports/postman_results.md)
- [Postman screenshots](reports/postman_screenshots/)
- [JMeter 5-user plan](tests/jmeter/CineBook_Performance_Test.jmx)
- [JMeter 20-user plan](tests/jmeter/CineBook_20_Users.jmx)
- [5-user CSV results](tests/jmeter/JMeter_5_Users.csv)
- [20-user CSV results](tests/jmeter/JMeter_20_Users.csv)
- [JMeter performance comparison](reports/jmeter_performance_comparison.md)
- [JMeter screenshots](reports/jmeter_screenshots/)

## 7. Git and GitHub Collaboration

The group used separate testing branches, commits, pull requests and review feedback to organize the work. The original testing branches included `testing/blackbox`, `testing/whitebox-selenium` and `testing/api-load`.

- [Repository](https://github.com/Javed640/CineBook-SQE-Project)
- [Pull requests](https://github.com/Javed640/CineBook-SQE-Project/pulls?q=is%3Apr)
- [Commit history](https://github.com/Javed640/CineBook-SQE-Project/commits/main/)
- [Contributors](https://github.com/Javed640/CineBook-SQE-Project/graphs/contributors)

## 8. Final Testing Summary

| Testing Activity | Total | Passed | Failed |
|---|---:|---:|---:|
| Black-Box | 49 | 48 | 1 |
| White-Box | 12 | 12 | 0 |
| Selenium | 7 | 7 | 0 |
| Postman | 8 | 8 | 0 |
| JMeter requests | 250 | 250 | 0 |

The results show that the main application features worked under the tested conditions. One movie-search defect was reported. Further testing and a fix for DR-01 would improve application quality. The results represent recorded test executions; different suites may cover the same behavior and are not counted as unique tests.

## 9. Source Structure

```text
CineBook/
├── app.py
├── run.py
├── requirements.txt
├── templates/
├── static/
├── docs/
├── tests/
│   ├── blackbox_test_cases.xlsx
│   ├── whitebox/
│   ├── selenium/
│   ├── postman/
│   └── jmeter/
└── reports/
    ├── Member_2_Javed_Ali/
    ├── blackbox_screenshots/
    ├── postman_screenshots/
    ├── jmeter_screenshots/
    └── testing reports and results
```

## 10. Important Notes

Use a local test database. Resetting it may remove users, movies and reservations. Back up any data you need before resetting. Existing movie showtimes may expire; use future showtimes for booking tests.

CineBook is an educational project for Software Quality Engineering practice. It is not intended for production use.
