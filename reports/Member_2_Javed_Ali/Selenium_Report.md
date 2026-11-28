# Task 4 – Automation Testing Using Selenium WebDriver

**Project:** CineBook – Cinema Ticket Booking System  
**Course:** SE3002 – Software Quality Engineering  
**Performed by:** Javed Ali (Member 2)  
**GitHub Repository:** [CineBook-SQE-Project](https://github.com/Javed640/CineBook-SQE-Project)  
**Working Branch:** `testing/whitebox-selenium` (shown in Selenium execution screenshots)  
**Execution Date:** 28 November 2026  
**Tools Used:** VS Code, Node.js, npm, Selenium WebDriver, Google Chrome and JavaScript

## 1. Objective

The main purpose of this task was to automate the functional test cases of CineBook using Selenium WebDriver with JavaScript. I wanted to check whether a customer could register, log in, search for movies, book tickets and cancel a confirmed booking through the actual browser interface.

I selected six test cases from the black-box testing handoff prepared by Member 1 and added one positive movie search test. I automated seven test cases in total, exceeding the assignment requirement of at least three linked test cases. I included both positive and negative testing and checked actual results against expected results using assertions.

## 2. Testing Environment

| Component | Details |
|---|---|
| Application | CineBook – Cinema Ticket Booking System |
| Application URL | `http://127.0.0.1:5000` |
| Application backend | Python Flask |
| Database | SQLite |
| Operating system | Windows |
| Automation language | JavaScript (CommonJS) |
| Automation tool | Selenium WebDriver 4.51.0 |
| Browser | Google Chrome |
| Code editor | Visual Studio Code |
| Assertions | Node.js `assert/strict` |
| Test runner | npm script executing six JavaScript test files |

### 2.1 Selenium Installation

I created a `tests/selenium` directory, initialized the Node.js package and installed Selenium WebDriver using npm.

```powershell
npm init -y
npm install selenium-webdriver
npm list selenium-webdriver
```

The installation output showed Selenium WebDriver version 4.51.0. npm reported zero known vulnerabilities at the time of installation.

![Selenium WebDriver installation](screenshots/selenium/01_webdriver_installation.png)

*Figure 1: Selenium WebDriver installation and version verification.*

### 2.2 Browser Connection Verification

Before automating the functional test cases, I created `browser_check.js` to check whether Selenium could start Chrome, open CineBook and retrieve the page title.

```powershell
node browser_check.js
```

The browser opened successfully and the page title was `Welcome · CineBook`. This was an environment verification step, not one of the seven functional test cases.

![Browser connection check](screenshots/selenium/02_browser_connection_check.png)

*Figure 2: Successful browser connection and page title verification.*

## 3. Selected Test Cases and Traceability

I selected test cases that cover important customer features and different testing techniques. The first three scripts originally used local identifiers TC-001, TC-002 and TC-003. I mapped them to the original black-box IDs below so that the execution screenshots remain traceable. The additional search test does not have a separate original black-box ID.

| Automation log ID | Original Black-Box ID | Test Case | Technique | Type | Script |
|---|---|---|---|---|---|
| TC-001 | TC-03 | Valid Login | Equivalence Partitioning | Positive | `login.test.js` |
| TC-002 | TC-04 | Invalid Login | Equivalence Partitioning | Negative | `login.test.js` |
| TC-003 | Additional (SEL-EX01) | Search Existing Movie | Equivalence Partitioning | Positive | `search.test.js` |
| TC-05 | TC-05 | Search Non-Existing Movie | Equivalence Partitioning | Negative | `invalid_search.test.js` |
| TC-01 | TC-01 | Valid Registration | Equivalence Partitioning | Positive | `registration.test.js` |
| TC-13 | TC-13 | Book Six Seats | Boundary Value Analysis | Positive | `booking.test.js` |
| TC-26 | TC-26 | Cancel Confirmed Booking | State Transition Testing | Positive | `cancellation.test.js` |

I used Equivalence Partitioning for valid and invalid inputs, Boundary Value Analysis for the maximum allowed seat quantity, and State Transition Testing for the change from Confirmed to Cancelled.

## 4. Automation Design and Implementation

I used Selenium to interact with the actual CineBook interface. The scripts perform browser navigation, locate web elements, enter input, click buttons and compare actual results with expected results. Explicit waits help the scripts wait for page navigation, visible elements, enabled buttons, messages and updated booking states.

The main automation methods were:

| Method or Feature | Purpose |
|---|---|
| `Builder().forBrowser('chrome')` | Start a Chrome browser session |
| `driver.get()` | Open an application page |
| `By.id()`, `By.css()`, `By.xpath()` | Locate web elements |
| `sendKeys()` | Enter test data |
| `click()` | Perform a browser interaction |
| `driver.wait()` and `until` | Wait for expected browser conditions |
| `assert.equal()` and related assertions | Verify actual results |
| `driver.takeScreenshot()` | Capture visual evidence |
| `driver.switchTo().alert()` / `until.alertIsPresent()` | Handle confirmation dialogs |
| `driver.quit()` | Close browser sessions |

I kept passwords in environment variables instead of including them in this report. I used a registered customer account for login, search and booking tests. Registration uses a timestamp-based unique email. The updated cancellation test creates a new booking and uses separate customer and administrator browser sessions to establish the required Confirmed state.

## 5. Individual Test Case Execution

### 5.1 TC-03 – Valid Login

**Automation log ID:** TC-001  
**Script:** `login.test.js`  
**Technique:** Equivalence Partitioning  
**Type:** Positive

**Precondition:** A valid customer account exists and the application is running.

**Test steps:**

1. Open the CineBook login page.
2. Enter the registered customer email and correct password.
3. Click the Sign in button.
4. Wait for the movies page to open and verify that the movie catalogue is available.

| Expected Result | Actual Result | Status |
|---|---|---|
| Movies page opens after successful login. | Movies page opened. | PASS |

### 5.2 TC-04 – Invalid Login

**Automation log ID:** TC-002  
**Script:** `login.test.js`  
**Technique:** Equivalence Partitioning  
**Type:** Negative

**Precondition:** A registered customer account exists.

**Test steps:**

1. Open the login page in a browser session.
2. Enter a registered email and an incorrect password.
3. Click Sign in.
4. Verify the error message and that the user is not redirected to the movies page.

| Expected Result | Actual Result | Status |
|---|---|---|
| `Invalid email or password.` | `Invalid email or password.` | PASS |

![Login automation results](screenshots/selenium/03_login_execution_results.png)

*Figure 3: Both login cases passed. The terminal shows 2 tests, 2 passed and 0 failed.*

### 5.3 SEL-EX01 – Search Existing Movie (Additional Test)

**Automation log ID:** TC-003  
**Script:** `search.test.js`  
**Technique:** Equivalence Partitioning  
**Type:** Positive

**Precondition:** The customer is logged in and Zootopia is available in the catalogue.

**Test steps:**

1. Log in to the customer account and open the movies page.
2. Locate the search field.
3. Enter `Zootopia`.
4. Verify that the returned movie title matches the search input.

| Expected Result | Actual Result | Status |
|---|---|---|
| Zootopia is found and displayed. | Zootopia; 1 movie found. | PASS |

![Existing movie search execution](screenshots/selenium/04_existing_movie_search_results.png)

*Figure 4: Successful existing movie search with one matching result.*

### 5.4 TC-05 – Search Non-Existing Movie

**Script:** `invalid_search.test.js`  
**Technique:** Equivalence Partitioning  
**Type:** Negative

**Precondition:** The customer is logged in and the movie catalogue is loaded.

**Test steps:**

1. Open the movies page.
2. Enter `NoSuchMovieTitleXYZ` into the search field.
3. Wait for the no-results message.
4. Verify the message, movie count and absence of matching movie cards.

| Verification | Expected Result | Actual Result | Status |
|---|---|---|---|
| Search message | `No movies match your search.` | `No movies match your search.` | PASS |
| Movie count | 0 | 0 | PASS |

![Non-existing movie search results](screenshots/selenium/05_TC05_non_existing_movie_search_results.png)

*Figure 5: Negative search test passed with zero matching movies.*

### 5.5 TC-01 – Valid Registration

**Script:** `registration.test.js`  
**Technique:** Equivalence Partitioning  
**Type:** Positive

**Precondition:** CineBook is running and the registration email is not already registered.

**Test steps:**

1. Open CineBook and select Create account.
2. Enter a valid name and a unique email address.
3. Enter a valid password and matching confirmation password.
4. Submit the registration form.
5. Verify the success message and that the sign-in form appears again.

I used a timestamp-based email so that each execution can create a separate test account without a duplicate-email conflict.

| Field | Test Data / Actual Result |
|---|---|
| Name | Selenium Registration User |
| Email pattern | `selenium_<timestamp>@javed.com` |
| Password | Valid test password (not printed here) |
| Expected message | `Account created. Please log in.` |
| Actual message | `Account created. Please log in.` |
| Login form displayed | Yes |
| Result | PASS |

![Test account registration form](screenshots/selenium/06_test_account_registration_form.png)

*Figure 6: Registration form used during initial test-account preparation.*

![Test account registration success](screenshots/selenium/07_test_account_registration_success.png)

*Figure 7: Initial test-account creation succeeded and the sign-in form was displayed.*

![Automated registration execution](screenshots/selenium/08_TC01_registration_execution_results.png)

*Figure 8: Actual automated TC-01 execution with a unique email and a successful result. Figures 6–7 illustrate the initial account setup; Figure 8 is the evidence for the automated registration test.*

### 5.6 TC-13 – Book Six Seats

**Script:** `booking.test.js`  
**Technique:** Boundary Value Analysis  
**Type:** Positive

CineBook permits a maximum of six seats in one booking. I selected six seats to test the upper valid boundary.

**Precondition:** The customer is logged in, a movie has a future showtime, and at least six seats are available.

**Test steps:**

1. Open the movies page and select a bookable movie.
2. Open its seat selection dialog.
3. Select six available seats and verify their labels and count.
4. Calculate the expected total from the displayed ticket price multiplied by six.
5. Verify the displayed booking total and submit the booking.
6. Open booking history and verify the matching booking, its stored total and Pending status.

**Observed test data:**

| Field | Actual Value |
|---|---|
| Movie | Captain America: Brave New World |
| Booking ID | CB-00001 |
| Ticket price | PKR 850 |
| Selected seats | A1, A2, A3, A4, A5, A6 |

**Expected total:** 850 × 6 = PKR 5,100.

| Verification | Expected Result | Actual Result | Status |
|---|---|---|---|
| Selected seat count | 6 | 6 | PASS |
| Displayed total | 5,100 | 5,100 | PASS |
| Saved booking total | 5,100 | 5,100 | PASS |
| Booking status | Pending | Pending | PASS |

![Six-seat booking execution](screenshots/selenium/09_TC13_six_seat_booking_results.png)

*Figure 9: TC-13 passed with six selected seats, correct displayed and saved totals, and Pending status.*

### 5.7 TC-26 – Cancel Confirmed Booking

**Script:** `cancellation.test.js`  
**Technique:** State Transition Testing  
**Type:** Positive

I selected this test to verify a valid booking state transition. The booking must be Confirmed before the customer cancels it.

| Initial State | Event | Expected Final State |
|---|---|---|
| Confirmed | Customer cancels booking and accepts confirmation | Cancelled |

**Precondition setup in the final script:**

1. Log in as a customer and record existing booking IDs.
2. Create a fresh one-seat booking and identify its new ID.
3. Open a separate administrator browser session and confirm that exact booking.
4. Refresh the customer booking history and verify the Confirmed state.

**Actual test steps:**

1. Locate the confirmed booking in customer booking history.
2. Click Cancel booking and accept the confirmation alert.
3. Verify the `Booking cancelled.` message.
4. Verify that the same booking changes to Cancelled and that its Cancel booking button is removed.

| Verification | Expected Result | Actual Result | Status |
|---|---|---|---|
| Initial state | Confirmed | confirmed | PASS |
| Final state | Cancelled | cancelled | PASS |
| Success message | `Booking cancelled.` | `Booking cancelled.` | PASS |
| Remaining cancel buttons on target booking | 0 | 0 | PASS |

![Initial successful cancellation execution](screenshots/selenium/10_TC26_initial_cancellation_execution.png)

*Figure 10: First successful cancellation of CB-00001 using the earlier booking-ID-based script.*

![Updated automatic cancellation execution](screenshots/selenium/11_TC26_updated_cancellation_execution.png)

*Figure 11: Updated cancellation script passed using a new booking, CB-00003, for Captain America: Brave New World.*

## 6. Problems Faced and Improvements

During the initial executions I faced a few automation and test-data setup problems. I corrected the scripts and ran the affected tests again.

| Problem | Cause / Observation | Improvement |
|---|---|---|
| Login timeout during search | Incorrect test-account password prevented navigation to `/movies`. | Corrected the password environment variable and reran the search test. |
| Element click intercepted during booking | Selenium could not click the target element at the reported screen position. | Added scrolling, visibility and enabled checks, clickability verification and a safe-click helper. |
| Repeated cancellation assertion failure | The selected booking was not in the required Confirmed state, including a previously cancelled booking. | Updated the script to create a fresh booking, confirm it as admin and cancel it as customer automatically. |
| Duplicate account risk | Reusing a registration email can cause an existing-account error. | Used a timestamp-based unique registration email. |

These initial failures were treated as automation or precondition issues, not confirmed application defects. The supplied screenshots show successful executions after the corrections. This does not establish that the entire application is defect-free.

## 7. Combined Test Execution

I first executed the login and existing-movie search scripts together using `npm test`. After completing the remaining scripts, I updated the npm test command to run all six functional test files in sequence, which together contain seven test cases.

```powershell
npm pkg set 'scripts.test=node login.test.js && node search.test.js && node invalid_search.test.js && node registration.test.js && node booking.test.js && node cancellation.test.js'
npm test
```

The updated cancellation script automatically establishes its booking precondition. It does not require a manually entered booking ID. The test runner uses `&&`, so execution stops if a script exits with a nonzero status.

![Combined login and search execution](screenshots/selenium/12_combined_login_search_execution.png)

*Figure 12: Earlier combined execution of three cases (two login tests and one existing-movie search test). The command displayed in this screenshot is `node login.test.js && node search.test.js`.*

I subsequently completed the seven-case combined run successfully. The supplied screenshot set does not contain a single terminal capture of the final seven-case run; Figure 12 documents the earlier three-case combined run. All seven individual successful results are supported by Figures 3–5, 8–9 and 11, and the final combined run is recorded here based on my execution confirmation.

## 8. Final Test Execution Results

| Black-Box ID / Additional ID | Test Case | Expected Result | Observed Result | Result |
|---|---|---|---|---|
| TC-03 | Valid Login | Movies page opens | Movies page opened | PASS |
| TC-04 | Invalid Login | Invalid email or password. | Matching error message | PASS |
| SEL-EX01 | Existing Movie Search | Zootopia found | Zootopia, 1 result | PASS |
| TC-05 | Non-Existing Movie Search | No matching movie, count 0 | Matching message, count 0 | PASS |
| TC-01 | Valid Registration | Account created; sign-in shown | Matching success message; sign-in shown | PASS |
| TC-13 | Book Six Seats | 6 seats; 5,100 total; Pending | 6 seats; 5,100 displayed and saved; Pending | PASS |
| TC-26 | Cancel Confirmed Booking | Confirmed → Cancelled | Confirmed → Cancelled; success message; no cancel button | PASS |

| Summary | Quantity |
|---|---:|
| Total functional test cases | 7 |
| Linked black-box cases | 6 |
| Additional test cases | 1 |
| Positive test cases | 5 |
| Negative test cases | 2 |
| Passed | 7 |
| Failed in final successful executions | 0 |
| Pass rate | 100% |
| Functional areas | 5 |
| Testing techniques | 3 |

Pass rate = (7 / 7) × 100 = 100%.

The pass rate applies to these seven selected Selenium cases only. It is not an application-wide coverage percentage. My separate white-box results are documented in `Whitebox_Report.md`.

## 9. Steps to Reproduce the Automation

From the project root, start the Flask application in one terminal (after installing the Python dependencies and activating the environment as needed):

```powershell
python run.py
```

Open another PowerShell terminal, navigate to the Selenium directory and install the locked dependencies:

```powershell
cd tests/selenium
npm ci
```

Set the credentials for the existing local demo accounts in the same terminal. The existing test customer is `selenium.test@javed.com`. If it is not present in the local database, create that test account first using a valid password. Use the actual working administrator account for the local application.

```powershell
$env:CINEBOOK_TEST_PASSWORD = (New-Object System.Net.NetworkCredential("", (Read-Host "Enter test account password" -AsSecureString))).Password
$env:CINEBOOK_ADMIN_EMAIL = Read-Host "Enter admin email"
$env:CINEBOOK_ADMIN_PASSWORD = (New-Object System.Net.NetworkCredential("", (Read-Host "Enter admin password" -AsSecureString))).Password
npm test
```

The movie catalogue must include Zootopia for the positive search case and a future show with at least six available seats for TC-13. TC-26 also requires an available seat to create its own booking. Repeated booking tests reserve seats and registration tests add new accounts, so I use a local test database with sufficient test data. I do not use a production database for these tests.

The scripts are stored under `tests/selenium/` in the project. This report package contains the report and the supplied evidence images, not a replacement set of test scripts. The screenshots have been separated from white-box and GitHub setup evidence and renamed for clear identification.

## 10. Conclusion

I successfully automated seven functional test cases of CineBook using Selenium WebDriver and JavaScript. The selected tests covered registration, login, movie search, seat booking and booking cancellation. I used explicit waits, browser interaction, assertions and screenshots to verify the expected behavior.

I improved the scripts after initial execution issues, especially by adding safe element clicks and automatic setup for the cancellation test. All seven selected tests passed in the successful executions. The automation exceeds the assignment minimum of three linked test cases and provides evidence of positive testing, negative testing, boundary value testing and state transition testing.
