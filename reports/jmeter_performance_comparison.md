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
| Average Response Time | 12 ms | 11 ms |
| Median Response Time | 8 ms | 10 ms |
| 90th Percentile | 11 ms | 16 ms |
| 95th Percentile | 11 ms | 21 ms |
| Maximum Response Time | 89 ms | 80 ms |
| Minimum Response Time | 6 ms | 4 ms |
| Error Rate | 0.00% | 0.00% |
| Throughput | 12.5 requests/sec | 41.16 requests/sec |

## 4. Analysis and Comparison

The 5-user test generated 50 requests, while the 20-user test generated 200 requests.

The average response time remained almost unchanged, decreasing from 12 ms to 11 ms. Throughput increased from approximately 12.5 to 41.16 requests per second.

The 95th percentile increased from 11 ms to 21 ms, indicating that some requests took longer under the higher concurrent workload. However, both tests recorded a 0% error rate.

## 5. Conclusion

The `GET /api/movies` endpoint handled both tested workloads successfully, with no recorded request failures. The results indicate that the endpoint performed consistently under the tested conditions.

However, these short tests do not establish the application's maximum capacity or guarantee performance under substantially higher workloads.

## 6. Evidence Files

- `tests/jmeter/CineBook_Performance_Test.jmx`
- `tests/jmeter/CineBook_20_Users.jmx`
- `tests/jmeter/JMeter_5_Users.csv`
- `tests/jmeter/JMeter_20_Users.csv`
- `tests/jmeter/JMeter_5_Users_Screenshot.png`
- `tests/jmeter/JMeter_20_Users_Screenshot.png`