# CineBook – Postman API Testing Report

## 1. Objective

The objective of this testing was to verify the CineBook REST API endpoints using Postman. Both successful and unsuccessful requests were tested to check API functionality and response validation.

## 2. Testing Environment

| Item | Details |
|---|---|
| Application | CineBook |
| Backend | Python Flask |
| Database | SQLite |
| Testing Tool | Postman |
| Base URL | `http://127.0.0.1:5000` |
| Authentication | Flask Session Cookie |

## 3. Test Cases and Results

| Test ID | HTTP Method | Endpoint | Scenario | Expected Status | Actual Result |
|---|---|---|---|---|---|
| API-01 | GET | `/api/health` | Check application health | 200 | Passed |
| API-02 | GET | `/api/movies` | Retrieve movie list | 200 | Passed* |
| API-03 | POST | `/api/auth/login` | Valid admin login | 200 | Passed |
| API-04 | POST | `/api/auth/login` | Invalid password | Error response | Passed |
| API-05 | GET | `/api/admin/movies` | Retrieve admin movie list | 200 | Passed |
| API-06 | POST | `/api/admin/movies` | Create test movie | 201 | Passed |
| API-07 | PUT | `/api/admin/movies/9` | Update test movie | 200 | Passed |
| API-08 | DELETE | `/api/admin/movies/9` | Archive test movie | 200 | Passed |

*Confirm API-02's actual status and test result from your Postman screenshot before final submission.

## 4. Negative Testing

API-04 tested login using an incorrect password.

The application returned an unsuccessful login response, and the Postman assertions verified the expected error behaviour.

## 5. HTTP Methods Covered

The testing included:

- GET – Retrieve application and movie information.
- POST – Authenticate and create a movie.
- PUT – Update an existing movie.
- DELETE – Archive a movie.

## 6. Authentication

The admin login request established a Flask session. Postman retained the session cookie for subsequent protected admin requests.

## 7. Conclusion

Eight API test requests were executed using Postman. The tests covered successful requests, an invalid login scenario, response validation, and multiple HTTP methods.

The exported Postman collection and screenshots provide the execution evidence for these tests.

## 8. Evidence

- Exported collection: `tests/postman/CineBook_Postman_Collection.json`
- Screenshots: `reports/postman_screenshots/`
