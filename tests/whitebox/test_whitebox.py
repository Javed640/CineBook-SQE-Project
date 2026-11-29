from datetime import datetime, timedelta
from types import SimpleNamespace
from app import booking_error


# Helper Function: Create a Valid Movie

def create_movie(active=True, expired=False):
    return SimpleNamespace(
        active=active,
        showtime=datetime.now() + timedelta(
            days=-1 if expired else 1
        )
    )


# WB-01: Movie Does Not Exist

def test_01_movie_not_available():
    result = booking_error(None, ["A1"], [])
    assert result == ("Movie is not available.", 404)


# WB-02: Expired Showtime

def test_02_expired_showtime():
    movie = create_movie(expired=True)
    result = booking_error(movie, ["A1"], [])
    assert result == ("This show has already started.", 400)


# WB-03: More Than Six Seats

def test_03_excessive_seats():
    movie = create_movie()
    seats = ["A1", "A2", "A3", "A4", "A5", "A6", "A7"]
    result = booking_error(movie, seats, [])
    assert result == ("Select between 1 and 6 seats.", 400)


# WB-04: Invalid Seat Number

def test_04_invalid_seat_number():
    movie = create_movie()
    result = booking_error(movie, ["Z99"], [])
    assert result == ("Invalid seat selection.", 400)


# WB-05: Duplicate Seats

def test_05_duplicate_seats():
    movie = create_movie()
    result = booking_error(movie, ["A1", "A1"], [])
    assert result == ("Duplicate seats are not allowed.", 400)


# WB-06: Unavailable Seat

def test_06_unavailable_seat():
    movie = create_movie()
    result = booking_error(movie, ["A1"], ["A1"])
    assert result == ("Some seats are no longer available.", 409)


# WB-07: Valid Booking

def test_07_valid_booking():
    movie = create_movie()
    result = booking_error(movie, ["A1"], [])
    assert result is None


# WB-08: Inactive Movie

def test_08_inactive_movie():
    movie = create_movie(active=False)
    result = booking_error(movie, ["A1"], [])
    assert result == ("Movie is not available.", 404)


# WB-09: Invalid Seat Collection Type

def test_09_invalid_seat_collection_type():
    movie = create_movie()
    result = booking_error(movie, "A1", [])
    assert result == ("Select between 1 and 6 seats.", 400)


# WB-10: Zero Seats Selected

def test_10_zero_seats():
    movie = create_movie()
    result = booking_error(movie, [], [])
    assert result == ("Select between 1 and 6 seats.", 400)


# WB-11: Invalid Seat Data Type

def test_11_invalid_seat_data_type():
    movie = create_movie()
    result = booking_error(movie, [123], [])
    assert result == ("Invalid seat selection.", 400)


# WB-12: Maximum Valid Seat Selection

def test_12_maximum_valid_seats():
    movie = create_movie()
    seats = ["A1", "A2", "A3", "A4", "A5", "A6"]
    result = booking_error(movie, seats, [])
    assert result is None