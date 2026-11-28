# CineBook – Postman API Testing Report

## 1\. Objective

The objective of this testing was to verify the CineBook REST API endpoints using Postman. Both successful and unsuccessful requests were tested to check API functionality and response validation.

## 2\. Testing Environment

|Item|Details|
|-|-|
|Application|CineBook|
|Backend|Python Flask|
|Database|SQLite|
|Testing Tool|Postman|
|Base URL|`http://127.0.0.1:5000`|
|Authentication|Flask Session Cookie|

## 3\. Test Cases and Results

|Test ID|HTTP Method|Endpoint|Scenario|Expected Status|Actual Result|
|-|-|-|-|-|-|
|API-01|GET|`/api/health`|Check application health|200|Passed|
|API-02|GET|`/api/movies`|Retrieve movie list|200|Passed(200 OK, 8 movies returned)|
|API-03|POST|`/api/auth/login`|Valid admin login|200|Passed|
|API-04|POST|`/api/auth/login`|Invalid password|401|Passed (401 Unauthorized)|
|API-05|GET|`/api/admin/movies`|Retrieve admin movie list|200|Passed|
|API-06|POST|`/api/admin/movies`|Create test movie|201|Passed|
|API-07|PUT|`/api/admin/movies/9`|Update test movie|200|Passed|
|API-08|DELETE|`/api/admin/movies/9`|Archive test movie|200|Passed|



## 4\. Negative Testing

API-04 tested login using an incorrect password.

The application returned HTTP 401 Unauthorized with the message "Invalid email or password." The test verified that invalid login credentials were rejected successfully.



## 5\. HTTP Methods Covered

The testing included:

* GET – Retrieve application and movie information.
* POST – Authenticate and create a movie.
* PUT – Update an existing movie.
* DELETE – Archive a movie.

## 6\. Authentication

The admin login request established a Flask session. Postman retained the session cookie for subsequent protected admin requests.

## 7\. Conclusion

Eight API test requests were executed using Postman. The tests covered successful requests, an invalid login scenario, response validation, and multiple HTTP methods.

The exported Postman collection and screenshots provide the execution evidence for these tests.

## 8\. Evidence

* Exported collection: `tests/postman/CineBook\_Postman\_Collection.json`
* Screenshots: `reports/postman\_screenshots/`
