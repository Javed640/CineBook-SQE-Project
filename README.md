# CineBook — Cinema Ticket Reservation

A compact educational web application for cinema ticket reservations. This project is used for Software Quality Engineering (SQE) testing activities.

## 1. Project Setup

### Requirements
- Python 3
- pip
- Git (optional)
- Postman (for API testing)
- Apache JMeter (for performance testing)

### Run on Windows

Open PowerShell in the project directory and execute:

```powershell
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe run.py
```

The application will be available at:

`http://127.0.0.1:5000`

Keep the Flask server running while performing API and performance tests.

## 2. Demo Admin Account

Use these credentials for admin-related testing:

- **Email:** `admin@cinema.com`
- **Password:** `Admin@1234`

## 3. Application Features

- Movie listing and details
- User registration and login
- Movie seat selection
- Ticket reservations
- Reservation management
- Admin movie management
- Admin reservation management
- Movie posters and related information

## 4. REST API Endpoints

The application provides REST API endpoints for:

- Health check: `GET /api/health`
- Movie listing: `GET /api/movies`
- User registration: `POST /api/auth/register`
- User login: `POST /api/auth/login`
- User logout: `POST /api/auth/logout`
- Current user: `GET /api/auth/me`
- Movie seats: `GET /api/movies/<movie_id>/seats`
- Reservations: reservation-related endpoints
- Admin movie management: `/api/admin/movies`
- Admin reservation management: admin reservation endpoints

For detailed endpoint information, see `docs/api_endpoints.md`.

## 5. Postman API and JMeter Performance Testing

### Running Postman API Tests

1. Start the Flask application.
2. Open Postman.
3. Import `tests/postman/CineBook_Postman_Collection.json`.
4. Set the base URL to `http://127.0.0.1:5000`.
5. Run the health check and movie-list requests.
6. Run the admin login request before executing admin-only requests.
7. Execute the remaining requests and review their response codes and test assertions.

The collection contains positive and negative API tests, including login validation and admin movie operations.

### Running JMeter Performance Tests

1. Start the Flask application.
2. Open Apache JMeter.
3. Select **File > Open**.
4. Open the required `.jmx` test plan from `tests/jmeter/`.
5. Run the test plan.
6. Review the results in the Aggregate Report listener.

The supplied tests include:

- 5 virtual users with 50 total requests.
- 20 virtual users with 200 total requests.

### Performance Test Results

The `GET /api/movies` endpoint was tested under both workloads.

| Metric | 5 Users | 20 Users |
|---|---:|---:|
| Total Requests | 50 | 200 |
| Average Response Time | 12 ms | 4 ms |
| Median Response Time | 8 ms | 4 ms |
| 90th Percentile | 11 ms | 6 ms |
| 95th Percentile | 11 ms | 6 ms |
| 99th Percentile | 89 ms | 8 ms |
| Maximum Response Time | 89 ms | 38 ms |
| Error Rate | 0.00% | 0.00% |
| Throughput | 12.53 requests/sec | 42.56 requests/sec |

Both tests completed with a 0% recorded error rate under the tested conditions. These short tests do not establish the application's maximum capacity.

## 6. Testing Evidence and Reports

Member 3 testing deliverables are organized as follows:

### Postman
- Collection: `tests/postman/CineBook_Postman_Collection.json`
- Results: `reports/postman_results.md`
- Screenshots: `reports/postman_screenshots/`

### JMeter
- Test plans: `tests/jmeter/`
- CSV results: `tests/jmeter/JMeter_5_Users.csv` and `tests/jmeter/JMeter_20_Users.csv`
- Performance report: `reports/jmeter_performance_comparison.md`
- Screenshots: `reports/jmeter_screenshots/`

### API Documentation
- `docs/api_endpoints.md`

## 7. Source Structure

The repository contains the application source code, templates, static assets, test plans, API testing collection, documentation, reports, and screenshots.

## 8. Scope for SQE Assignment 3

This repository includes the testing artifacts completed by the group. Member 3's deliverables include the Postman API collection and test results, API endpoint documentation, JMeter test plans and CSV results, and the performance comparison report with screenshots. Other assignment deliverables are handled by their respective group members.

## 9. Resetting Demo Data

Resetting the local database may remove existing demo users, movies, reservations, and other test data. Back up any data you need before resetting it.

## 10. Important Note

CineBook is an educational project intended for Software Quality Engineering practice. It is not intended for production use.
