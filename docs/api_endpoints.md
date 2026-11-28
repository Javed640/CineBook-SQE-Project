# CineBook API Endpoint Documentation

## 1. Base URL

```text
http://127.0.0.1:5000
```

This documentation describes the API endpoints implemented in the CineBook application. It is prepared for the Software Quality Engineering assignment and supports API and performance testing.

## 2. Health Endpoint

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Check application health |

## 3. Authentication Endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a customer |
| POST | `/api/auth/login` | Public | Sign in and establish a Flask session |
| POST | `/api/auth/logout` | Any | Clear the current session |
| GET | `/api/auth/me` | Signed in | Return the current user |

## 4. Customer Endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/movies` | Public | List active movies; supports `search` and `genre` query parameters |
| GET | `/api/movies/{movie_id}/seats` | Signed in | Return seat availability for a movie |
| POST | `/api/reservations` | Customer | Request a booking using `movie_id` and `seats` |
| GET | `/api/reservations/my` | Signed in | Return the current customer's reservations |
| DELETE | `/api/reservations/{reservation_id}` | Booking owner | Cancel an eligible reservation |

## 5. Admin Endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/admin/movies` | Admin | List movie records |
| POST | `/api/admin/posters` | Admin | Upload a JPG, PNG or WEBP poster using multipart form-data field `poster` |
| POST | `/api/admin/movies` | Admin | Add a movie |
| PUT | `/api/admin/movies/{movie_id}` | Admin | Update a movie |
| DELETE | `/api/admin/movies/{movie_id}` | Admin | Archive a movie from the catalogue |
| GET | `/api/admin/reservations` | Admin | List reservations |
| PATCH | `/api/admin/reservations/{reservation_id}` | Admin | Set a pending reservation to `confirmed` or `rejected` |

## 6. Authentication and Response Behaviour

- Login uses Flask session-cookie authentication, not JWT bearer tokens.
- Postman must retain the session cookie received after successful login for protected requests.
- Successful responses generally use `success`, `message`, and `data`.
- Error responses generally use `success` and `message`.
- JSON mutation requests use `Content-Type: application/json`, except poster uploads.
- Admin endpoints require an authenticated administrator.

## 7. Important Business Rules

- Movie prices must be whole numbers between PKR 100 and PKR 10,000.
- Movie genre must be one of the supported genres in the application.
- Movie showtime must be a future local date/time without a timezone suffix.
- Booking requests require a customer account, 1–6 distinct valid seat labels, and an available future screening.
- Admin movie deletion archives a movie by setting it inactive rather than physically deleting its historical record.
- Performance tests should only be performed against the locally deployed or explicitly authorised application.

## 8. Postman API Testing Coverage

The following requests were executed during Member 3 testing:

| Test ID | Method | Endpoint | Test Scenario |
|---|---|---|---|
| API-01 | GET | `/api/health` | Verify application health |
| API-02 | GET | `/api/movies` | Retrieve movie list |
| API-03 | POST | `/api/auth/login` | Valid admin login |
| API-04 | POST | `/api/auth/login` | Invalid password (negative test) |
| API-05 | GET | `/api/admin/movies` | Retrieve admin movie list |
| API-06 | POST | `/api/admin/movies` | Create a test movie |
| API-07 | PUT | `/api/admin/movies/{movie_id}` | Update the test movie |
| API-08 | DELETE | `/api/admin/movies/{movie_id}` | Archive the test movie |

HTTP status codes and response assertions are recorded in the exported Postman collection and execution evidence.

## 9. JMeter Performance Testing

The following endpoint was selected for performance testing:

```text
GET /api/movies
```

Two workloads were tested:

| Configuration | Test 1 | Test 2 |
|---|---:|---:|
| Virtual Users | 5 | 20 |
| Ramp-up Period | 5 seconds | 5 seconds |
| Loop Count | 10 | 10 |
| Total Requests | 50 | 200 |

Average response time, throughput, and error rate were compared. Detailed results are available in `reports/jmeter_performance_comparison.md`.

## 10. Testing Evidence

- Postman collection: `tests/postman/CineBook_Postman_Collection.json`
- Postman screenshots: `reports/postman_screenshots/`
- JMeter test plans: `tests/jmeter/`
- JMeter CSV results: `tests/jmeter/`
- JMeter screenshots: `reports/jmeter_screenshots/`
- Postman results report: `reports/postman_results.md`
- JMeter comparison report: `reports/jmeter_performance_comparison.md`
