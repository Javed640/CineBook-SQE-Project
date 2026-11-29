# Task 2 – White-Box Testing

**Project:** CineBook – Cinema Ticket Booking System  
**Course:** SE3002 – Software Quality Engineering  
**Performed by:** Javed Ali  
**GitHub Branch:** `testing/whitebox-selenium`  
**Tools Used:** VS Code, Python, pytest, pytest-cov, Coverage.py and Draw.io

## 1. Objective

The main purpose of this task was to test the internal logic of the CineBook application. I wanted to check whether the booking validation function was working correctly in different situations.

I selected a function, analyzed its source code, created a Control Flow Graph, calculated cyclomatic complexity, identified independent paths, designed test cases and executed them using pytest.

## 2. Selected Function

I studied the `app.py` file of the CineBook project and selected the `booking_error()` function for white-box testing.

| Attribute | Description |
|---|---|
| Function Name | `booking_error()` |
| Source File | `app.py` |
| Line Numbers | 261–275 |
| Input Parameters | `movie`, `seats`, `unavailable` |
| Main Validation Rules | 6 |
| Return Statements | 7 |
| Purpose | To validate ticket booking requests |

### 2.1 Reason for Selecting This Function

I selected this function because ticket booking is one of the main features of CineBook. Before accepting a booking, the function checks movie availability, showtime and seat selection. It contains multiple conditions, decisions and execution paths, so it is suitable for white-box testing.

### 2.2 Source Code

```python
def booking_error(movie, seats, unavailable):
    """Business rules are separated from HTTP handling for readability."""
    if not movie or not movie.active:
        return 'Movie is not available.', 404
    if movie.showtime <= datetime.now():
        return 'This show has already started.', 400
    if not isinstance(seats, list) or not 1 <= len(seats) <= 6:
        return 'Select between 1 and 6 seats.', 400
    if any(not isinstance(s, str) or s not in SEATS for s in seats):
        return 'Invalid seat selection.', 400
    if len(set(seats)) != len(seats):
        return 'Duplicate seats are not allowed.', 400
    if any(s in unavailable for s in seats):
        return 'Some seats are no longer available.', 409
    return None
```

![Selected function in app.py](screenshots/03_selected_function.png)

*Figure 1: Selected function in app.py.*

## 3. Source Code Analysis

After selecting the function, I studied its source code and identified six main validation rules. I divided these checks into six main decisions.

| Decision ID | Validation Check | True Outcome | False Outcome |
|---|---|---|---|
| D1 | Movie is unavailable or inactive | Return error with 404 | Continue |
| D2 | Showtime has expired | Return error with 400 | Continue |
| D3 | Seat quantity or type is invalid | Return error with 400 | Continue |
| D4 | Seat label or data type is invalid | Return error with 400 | Continue |
| D5 | Duplicate seats are selected | Return error with 400 | Continue |
| D6 | Selected seats are unavailable | Return error with 409 | Continue |

If any error condition becomes True, the function returns an error message and a status code. If all six error conditions are False, it returns `None`, which means the booking validation is successful.

### 3.1 Short-Circuit Evaluation

While studying the function, I also identified conditions that use the OR operator. For example:

```python
if not movie or not movie.active:
```

If the movie does not exist, the first condition becomes True and Python does not need to check the second condition. I considered different situations like this while designing extra test cases. The `any()` expressions also stop checking once a matching seat is found.

## 4. Control Flow Graph (CFG)

After understanding the function, I created its Control Flow Graph using Draw.io. I represented each main validation check as one decision node with True and False branches. If a decision becomes True, the function returns an error. Otherwise, it moves to the next decision. All return statements connect to a common exit node.

![Decision-level Control Flow Graph](screenshots/04_control_flow_graph.png)

*Figure 2: Decision-level CFG, rendered from the node and edge structure of the Draw.io file.*

The editable [Draw.io file](04_control_flow_graph.drawio) is also included.

| Component | Quantity |
|---|---:|
| Total Nodes | 15 |
| Total Edges | 20 |
| Decision Nodes | 6 |
| Connected Components | 1 |

## 5. Cyclomatic Complexity

I calculated cyclomatic complexity using two formulas to find the number of independent basis paths in my simplified CFG.

### 5.1 Method 1 – Using Nodes and Edges

$$V(G)=E-N+2P$$

Where E = 20 edges, N = 15 nodes and P = 1 connected component.

$$V(G)=20-15+2(1)=7$$

### 5.2 Method 2 – Using Decision Nodes

$$V(G)=D+1$$

Where D = 6 decision nodes.

$$V(G)=6+1=7$$

I obtained the same result using both formulas. The cyclomatic complexity of the simplified CFG is **7**. For this calculation, I treated each main `if` statement as one decision. A more detailed graph that separates short-circuit conditions and generator iterations has a different complexity. I used extra tests to check several of these additional conditions.

## 6. Independent Basis Paths

After calculating the cyclomatic complexity, I identified seven independent basis paths in the simplified CFG. Each path represents a different route from the start of the function to its end.

| Path ID | Node Sequence | Situation |
|---|---|---|
| P1 | 1 → 2 → 3 → 15 | Movie unavailable |
| P2 | 1 → 2 → 4 → 5 → 15 | Showtime expired |
| P3 | 1 → 2 → 4 → 6 → 7 → 15 | Invalid seat quantity or type |
| P4 | 1 → 2 → 4 → 6 → 8 → 9 → 15 | Invalid seat selection |
| P5 | 1 → 2 → 4 → 6 → 8 → 10 → 11 → 15 | Duplicate seats |
| P6 | 1 → 2 → 4 → 6 → 8 → 10 → 12 → 13 → 15 | Unavailable seats |
| P7 | 1 → 2 → 4 → 6 → 8 → 10 → 12 → 14 → 15 | Successful validation |

These paths helped me decide which inputs were required to test each execution route.

## 7. White-Box Test Case Design

I designed seven basic tests to cover the seven independent paths. I also added five extra tests to check different conditions, invalid inputs and boundary values. In total, I designed 12 test cases.

Unless stated otherwise, the movie is active with a future showtime, the selected seats are `["A1"]`, and the unavailable seat list is empty.

| Test ID | Test Scenario | Test Input | Expected Result | Path |
|---|---|---|---|---|
| WB-01 | Movie does not exist | `movie=None` | Movie is not available., 404 | P1 |
| WB-02 | Expired showtime | Past showtime | This show has already started., 400 | P2 |
| WB-03 | More than six seats | A1–A7 | Select between 1 and 6 seats., 400 | P3 |
| WB-04 | Invalid seat label | `["Z99"]` | Invalid seat selection., 400 | P4 |
| WB-05 | Duplicate seats | `["A1", "A1"]` | Duplicate seats are not allowed., 400 | P5 |
| WB-06 | Unavailable seat | A1 in unavailable list | Some seats are no longer available., 409 | P6 |
| WB-07 | Valid booking selection | `["A1"]` | `None` | P7 |
| WB-08 | Inactive movie | `active=False` | Movie is not available., 404 | P1 |
| WB-09 | Invalid seat collection type | `"A1"` instead of a list | Select between 1 and 6 seats., 400 | P3 |
| WB-10 | Zero seats selected | `[]` | Select between 1 and 6 seats., 400 | P3 |
| WB-11 | Invalid seat data type | `[123]` | Invalid seat selection., 400 | P4 |
| WB-12 | Maximum valid seats | A1–A6 | `None` | P7 |

For each test, I kept the other inputs valid wherever necessary so the function could reach the condition I wanted to test.

## 8. Test Implementation

After designing the test cases, I created a separate Python file: [`tests/whitebox/test_whitebox.py`](../../tests/whitebox/test_whitebox.py). I imported the original `booking_error()` function from `app.py` and wrote 12 test functions without changing the original function.

### 8.1 Helper Function

I created a helper function named `create_movie()` to generate temporary movie objects. This helped me avoid writing the same code repeatedly.

```python
def create_movie(active=True, expired=False):
    return SimpleNamespace(
        active=active,
        showtime=datetime.now() + timedelta(
            days=-1 if expired else 1
        )
    )
```

Using this helper, I could create active movies, inactive movies and movies with expired showtimes.

### 8.2 Sample Test Case – WB-01

```python
def test_01_movie_not_available():
    result = booking_error(None, ["A1"], [])
    assert result == ("Movie is not available.", 404)
```

In this test, I passed `None` as the movie input and checked whether the function returned the expected message and status code. I used assertions in all 12 test cases to compare actual and expected results. The full implementation is in `test_whitebox.py`.

## 9. Test Execution

After writing all 12 test cases, I ran them using pytest in the VS Code PowerShell terminal.

```powershell
.\venv\Scripts\python.exe -m pytest tests/whitebox/test_whitebox.py -v
```

### 9.1 Actual Test Results

| Test ID | Expected Result | Actual Result | Status |
|---|---|---|---|
| WB-01 | Movie is not available., 404 | Movie is not available., 404 | PASS |
| WB-02 | This show has already started., 400 | This show has already started., 400 | PASS |
| WB-03 | Select between 1 and 6 seats., 400 | Select between 1 and 6 seats., 400 | PASS |
| WB-04 | Invalid seat selection., 400 | Invalid seat selection., 400 | PASS |
| WB-05 | Duplicate seats are not allowed., 400 | Duplicate seats are not allowed., 400 | PASS |
| WB-06 | Some seats are no longer available., 409 | Some seats are no longer available., 409 | PASS |
| WB-07 | `None` | `None` | PASS |
| WB-08 | Movie is not available., 404 | Movie is not available., 404 | PASS |
| WB-09 | Select between 1 and 6 seats., 400 | Select between 1 and 6 seats., 400 | PASS |
| WB-10 | Select between 1 and 6 seats., 400 | Select between 1 and 6 seats., 400 | PASS |
| WB-11 | Invalid seat selection., 400 | Invalid seat selection., 400 | PASS |
| WB-12 | `None` | `None` | PASS |

The passing assertions confirm that the actual results matched the expected values.

### 9.2 Test Execution Summary

| Metric | Result |
|---|---:|
| Total Test Cases | 12 |
| Passed Test Cases | 12 |
| Failed Test Cases | 0 |
| Test Pass Rate | 100% |
| Execution Time (shown below) | 2.33 seconds |

![pytest execution results](screenshots/06_whitebox_booking_error_test_results.png)

*Figure 3: Actual execution results for all 12 white-box tests.*

## 10. Code Coverage Analysis

After executing the test cases, I calculated statement coverage and branch coverage using pytest-cov and Coverage.py. I wanted to check how much of the selected function had been executed by my tests.

### 10.1 Statement Coverage

I ran the following command to measure statement coverage:

```powershell
.\venv\Scripts\python.exe -m pytest tests/whitebox/test_whitebox.py -v --cov=app --cov-report=term-missing
```

The statement coverage of the complete `app.py` file was 46%. Since I was testing only one function, I extracted its coverage separately.

$$SC=\frac{\text{Executed statements}}{\text{Total statements}}\times100$$

$$SC=\frac{13}{13}\times100=100\%$$

All 13 measured executable statements of the selected function were covered.

![Statement coverage output](screenshots/08_whitebox_statement_coverage.png)

*Figure 4: Statement coverage of the complete app.py file.*

### 10.2 Branch Coverage

I then ran the following command to measure branch coverage:

```powershell
.\venv\Scripts\python.exe -m pytest tests/whitebox/test_whitebox.py -v --cov=app --cov-branch --cov-report=term-missing
```

$$BC=\frac{\text{Executed branches}}{\text{Total branches}}\times100$$

$$BC=\frac{12}{12}\times100=100\%$$

All 12 measured branches of `booking_error()` were covered by my test cases.

![Branch-enabled coverage output](screenshots/09_whitebox_branch_coverage.png)

*Figure 5: Combined statement and branch coverage of app.py (37%).*

### 10.3 Function-Level Coverage

The initial coverage report included the complete `app.py` file. To get the results of my selected function, I generated a JSON report.

```powershell
.\venv\Scripts\python.exe -m coverage json -o reports/whitebox_coverage.json
```

I used Python to read the function-level results from that report:

```powershell
.\venv\Scripts\python.exe -c "import json; d=json.load(open('reports/whitebox_coverage.json')); print(json.dumps(d['files']['app.py']['functions']['booking_error']['summary'], indent=4))"
```

![Raw function-level coverage output](screenshots/07_whitebox_booking_error_raw_coverage.png)

*Figure 6: Original function-level coverage results.*

### 10.4 Final Coverage Results

| Coverage Metric | Result |
|---|---:|
| Total Executable Statements | 13 |
| Covered Statements | 13 |
| Missing Statements | 0 |
| Total Measured Branches | 12 |
| Covered Branches | 12 |
| Missing Branches | 0 |
| Statement Coverage | 100% |
| Branch Coverage | 100% |

![Final function-level coverage summary](screenshots/10_whitebox_booking_error_coverage_summary.png)

*Figure 7: Final coverage summary of booking_error().*

### 10.5 Coverage Comparison

| Coverage Type | Result |
|---|---:|
| Complete app.py Statement Coverage | 46% |
| Complete app.py Combined Statement and Branch Coverage | 37% |
| booking_error() Statement Coverage | 100% |
| booking_error() Measured Branch Coverage | 100% |

The overall coverage of `app.py` was lower because my tests focused on the booking validation function rather than every feature of the application. The 37% value is combined coverage, not a branch-only percentage.

## 11. Defect Analysis

During white-box testing, I did not find any defects in the selected function under the tested conditions. All 12 test cases passed, and the actual results matched the expected results.

However, 100% statement and measured branch coverage does not mean the function is completely free from defects. It also does not prove that every possible input combination or individual Boolean condition has been covered.

## 12. Learning Outcomes

- I analyzed the source code of `app.py` and selected the `booking_error()` function for testing.
- I studied the six main validation rules and their conditions.
- I created a Control Flow Graph of the selected function using Draw.io.
- I calculated cyclomatic complexity using two formulas and got a result of 7 for the simplified CFG.
- I identified seven independent basis paths from the CFG.
- I designed and implemented 12 structural test cases in `test_whitebox.py`.
- I used a helper function to create reusable movie test data.
- I used pytest to run all 12 test cases and recorded the results.
- I calculated statement and branch coverage using pytest-cov.
- I extracted the selected function's coverage results from the JSON report.
- I captured screenshots of the testing process and results.
- I analyzed the results and prepared this white-box testing report.

## 13. Conclusion

I successfully completed white-box testing of the `booking_error()` function of CineBook. I analyzed the source code, created a simplified Control Flow Graph, calculated a cyclomatic complexity of 7 and identified seven independent basis paths.

I designed and executed 12 test cases using pytest. All 12 tests passed, and the selected function achieved 100% statement coverage and 100% measured branch coverage.

Based on these results, the booking validation function worked correctly in all the tested situations. This task helped me understand how white-box testing can be applied to a real web application.
