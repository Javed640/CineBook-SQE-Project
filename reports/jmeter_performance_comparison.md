# CineBook – JMeter Performance Testing Report

## 1. Objective

To evaluate the performance of the CineBook application using Apache JMeter by testing the `GET /api/movies` endpoint with 5 and 20 concurrent virtual users.

## 2. Test Configuration

| Setting | Test 1 | Test 2 |
|---|---:|---:|
| Virtual Users | 5 | 20 |
| Ramp-up Period | 5 seconds | 5 seconds |
| Loop Count | 10 | 10 |
| Endpoint | GET /api/movies | GET /api/movies |
| Total Requests | 50 | 200 |

## 3. Performance Results

| Metric | 5 Users | 20 Users |
|---|---:|---:|
| Total Samples | 50 | 200 |
| Average Response Time | 12 ms | 4 ms |
| Median Response Time | 8 ms | 4 ms |
| 90th Percentile | 11 ms | 6 ms |
| 95th Percentile | 11 ms | 6 ms |
| 99th Percentile | 89 ms | 8 ms |
| Maximum Response Time | 89 ms | 38 ms |
| Minimum Response Time | 6 ms | 2 ms |
| Error Rate | 0.00% | 0.00% |
| Throughput | 12.5 requests/sec | 42.56 requests/sec |

## 4. Analysis and Comparison

The 5-user test generated 50 requests, while the 20-user test generated 200 requests.

The average response time decreased from 12 ms to 4 ms. Throughput increased from approximately 12.5 to 42.56 requests per second.

The 20-user test recorded a maximum response time of 38 ms, with a 0% error rate. Both tests completed successfully without recorded request failures.

These results indicate that the API handled the tested workloads successfully. However, these short tests do not establish the application's maximum capacity or guarantee performance under substantially higher workloads.

## 5. Conclusion

The `GET /api/movies` endpoint handled both tested workloads successfully, with no recorded request failures.

The 20-user test processed 200 requests with an average response time of 4 ms and a throughput of approximately 42.56 requests per second.

Overall, the results indicate that the endpoint performed successfully under the tested conditions. Further testing with higher user loads and longer durations would be needed to determine the application's maximum capacity.

## 6. Evidence Files

### JMeter Test Plans
- `tests/jmeter/CineBook_Performance_Test.jmx`
- `tests/jmeter/CineBook_20_Users.jmx`

### CSV Results
- `tests/jmeter/JMeter_5_Users.csv`
- `tests/jmeter/JMeter_20_Users.csv`

### Screenshots
- `jmeter_screenshots/JMeter_5_Users_Screenshot.png`
- `jmeter_screenshots/JMeter_20_Users_Screenshot.png`
