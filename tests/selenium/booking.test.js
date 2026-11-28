const { Builder, By, until } = require('selenium-webdriver');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const BASE_URL = 'http://127.0.0.1:5000';
const EMAIL = 'selenium.test@javed.com';
const PASSWORD = process.env.CINEBOOK_TEST_PASSWORD;

const SCREENSHOT_DIR = path.join(
    __dirname,
    '../../reports/Member_2_Javed_Ali/screenshots'
);

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });


// ==========================================
// Helper Function: Save Screenshot
// ==========================================

async function saveScreenshot(driver, filename) {

    const screenshot = await driver.takeScreenshot();

    fs.writeFileSync(
        path.join(SCREENSHOT_DIR, filename),
        screenshot,
        'base64'
    );
}


// ==========================================
// Helper Function: Extract Numeric Price
// ==========================================

function extractPrice(text) {

    const price = parseFloat(
        text.replace(/[^0-9.]/g, '')
    );

    assert.ok(Number.isFinite(price), 'Invalid price');

    return price;
}


// ==========================================
// Helper Function: Safe Element Click
// ==========================================

async function safeClick(driver, element) {

    await driver.wait(
        until.elementIsVisible(element),
        10000
    );

    await driver.wait(
        until.elementIsEnabled(element),
        10000
    );

    await driver.executeScript(
        `arguments[0].scrollIntoView({
            block: 'center',
            inline: 'center',
            behavior: 'instant'
        });`,
        element
    );

    await driver.wait(async () => {

        const clickable = await driver.executeScript(`
            const el = arguments[0];
            const rect = el.getBoundingClientRect();

            const left = Math.max(0, rect.left);
            const right = Math.min(
                window.innerWidth, rect.right
            );

            const top = Math.max(0, rect.top);
            const bottom = Math.min(
                window.innerHeight, rect.bottom
            );

            if (right <= left || bottom <= top) {
                return false;
            }

            const x = (left + right) / 2;
            const y = (top + bottom) / 2;

            const visibleElement =
                document.elementFromPoint(x, y);

            return visibleElement === el ||
                el.contains(visibleElement);

        `, element);

        if (!clickable) {
            return false;
        }

        try {

            await element.click();
            return true;

        } catch (error) {

            if (
                error.name === 'ElementClickInterceptedError'
            ) {
                return false;
            }

            throw error;
        }

    }, 10000, 'Element is not safely clickable');
}


// ==========================================
// TC-13: Book Six Seats
// Technique: Boundary Value Analysis
// Type: Positive Testing
// ==========================================

async function testSixSeatBooking() {

    assert.ok(
        PASSWORD,
        'Test account password is required'
    );

    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    let currentStep = 'Browser initialization';

    try {

        await driver.manage().window().maximize();

        // Step 1: Open CineBook

        currentStep = 'Open CineBook';

        await driver.get(BASE_URL);


        // Step 2: Login to customer account

        currentStep = 'Customer login';

        await driver.wait(
            until.elementLocated(By.id('login-email')),
            10000
        );

        await driver.findElement(
            By.id('login-email')
        ).sendKeys(EMAIL);

        await driver.findElement(
            By.id('login-password')
        ).sendKeys(PASSWORD);

        const loginButton = await driver.findElement(
            By.css('#login-form button[type="submit"]')
        );

        await safeClick(driver, loginButton);


        // Step 3: Wait for movies page

        currentStep = 'Wait for movies page';

        await driver.wait(
            until.urlIs(BASE_URL + '/movies'),
            10000
        );

        await driver.wait(
            until.elementLocated(By.css('.movie-card')),
            10000
        );

        console.log('Customer login: SUCCESS');


        // Step 4: Find a bookable movie

        currentStep = 'Find a bookable movie';

        const movieCards = await driver.findElements(
            By.css('.movie-card')
        );

        let movieName;
        let ticketPrice;
        let availableSeats = [];

        for (const card of movieCards) {

            const bookButton = await card.findElement(
                By.css('button.primary')
            );

            if (!(await bookButton.isEnabled())) {
                continue;
            }

            movieName = await card.findElement(
                By.css('h3')
            ).getText();

            const priceText = await card.findElement(
                By.css('.price-block strong')
            ).getText();

            ticketPrice = extractPrice(priceText);

            currentStep = 'Open booking dialog: ' + movieName;

            await safeClick(driver, bookButton);


            // Step 5: Wait for seat grid

            currentStep = 'Wait for seat grid';

            await driver.wait(
                until.elementLocated(
                    By.css('#seat-grid button.seat')
                ),
                10000
            );

            availableSeats = await driver.findElements(
                By.css(
                    '#seat-grid button.seat:not([disabled])'
                )
            );

            if (availableSeats.length >= 6) {
                break;
            }

            const closeButton = await driver.findElement(
                By.id('close-booking')
            );

            await safeClick(driver, closeButton);

            const dialog = await driver.findElement(
                By.id('booking-dialog')
            );

            await driver.wait(
                until.elementIsNotVisible(dialog),
                10000
            );
        }

        assert.ok(
            availableSeats.length >= 6,
            'No movie has six available seats'
        );

        console.log('Selected Movie:', movieName);
        console.log('Ticket Price:', ticketPrice);


        // Step 6: Collect six available seat labels

        const selectedSeats = [];

        for (let i = 0; i < 6; i++) {

            const seatLabel = await availableSeats[i]
                .getAttribute('data-seat');

            selectedSeats.push(seatLabel);
        }


        // Step 7: Select exactly six seats

        for (const seatLabel of selectedSeats) {

            currentStep = 'Select seat ' + seatLabel;

            const seatButton = await driver.wait(
                until.elementLocated(
                    By.css(
                        `#seat-grid button.seat[data-seat="${seatLabel}"]`
                    )
                ),
                10000
            );

            await safeClick(driver, seatButton);

            await driver.wait(async () => {

                return (
                    await seatButton.getAttribute(
                        'aria-pressed'
                    )
                ) === 'true';

            }, 10000);

            console.log('Seat selected:', seatLabel);
        }


        // Step 8: Verify selected seats

        currentStep = 'Verify six selected seats';

        const selectedText = await driver.findElement(
            By.id('selected-seats')
        ).getText();

        const actualSeats = selectedText
            .split(',')
            .map(seat => seat.trim());

        assert.equal(
            actualSeats.length,
            6,
            'Selected seat count is incorrect'
        );

        assert.deepEqual(
            [...actualSeats].sort(),
            [...selectedSeats].sort()
        );

        console.log('Seat count verification: PASS');


        // Step 9: Verify total booking price

        currentStep = 'Verify booking total';

        const expectedTotal = ticketPrice * 6;

        const totalText = await driver.findElement(
            By.id('booking-total')
        ).getText();

        const actualTotal = extractPrice(totalText);

        assert.equal(
            Math.round(actualTotal * 100),
            Math.round(expectedTotal * 100),
            'Booking total is incorrect'
        );

        console.log('Price calculation verification: PASS');


        // Capture selected seats screenshot

        await saveScreenshot(
            driver,
            '25_selenium_TC13_six_seats_selected.png'
        );


        // Step 10: Submit booking

        currentStep = 'Submit six-seat booking';

        const submitButton = await driver.findElement(
            By.id('submit-booking')
        );

        await safeClick(driver, submitButton);

        console.log('Booking submitted');


        // Step 11: Wait for bookings page

        currentStep = 'Wait for bookings page';

        await driver.wait(
            until.urlIs(BASE_URL + '/bookings'),
            10000
        );

        await driver.wait(
            until.elementLocated(By.css('.ticket')),
            10000
        );


        // Step 12: Find matching booking

        currentStep = 'Verify booking history';

        const tickets = await driver.findElements(
            By.css('.ticket')
        );

        let bookingID = '';
        let actualStatus = '';
        let bookedTotal;
        let bookingFound = false;

        for (const ticket of tickets) {

            const title = await ticket.findElement(
                By.css('h2')
            ).getText();

            if (title !== movieName) {
                continue;
            }

            const text = await ticket.getText();

            const seatLine = text.split('\n')
                .find(line => line.startsWith('Seats:'));

            if (!seatLine) {
                continue;
            }

            const bookedSeats = seatLine
                .replace('Seats:', '')
                .split(',')
                .map(seat => seat.trim())
                .sort();

            const sameSeats =
                JSON.stringify(bookedSeats) ===
                JSON.stringify([...selectedSeats].sort());

            if (!sameSeats) {
                continue;
            }

            const status = await ticket.findElement(
                By.css('.ticket-side > :first-child')
            ).getText();

            if (status.trim().toLowerCase() !== 'pending') {
                continue;
            }

            actualStatus = status.trim();

            bookingID = await ticket.findElement(
                By.css('.ticket-info small')
            ).getText();

            const bookingPrice = await ticket.findElement(
                By.css('.ticket-side strong')
            ).getText();

            bookedTotal = extractPrice(bookingPrice);

            bookingFound = true;

            await driver.executeScript(
                `arguments[0].scrollIntoView({
                    block: 'center'
                });`,
                ticket
            );

            break;
        }


        // Step 13: Verify booking result

        currentStep = 'Verify final booking result';

        assert.ok(
            bookingFound,
            'Matching pending booking was not found'
        );

        assert.equal(
            actualStatus.toLowerCase(),
            'pending'
        );

        assert.equal(
            Math.round(bookedTotal * 100),
            Math.round(expectedTotal * 100)
        );


        // Step 14: Capture booking screenshot

        await saveScreenshot(
            driver,
            '26_selenium_TC13_booking_pass.png'
        );


        // Step 15: Display test results

        console.log('');
        console.log('CINEBOOK - SELENIUM TESTING');
        console.log('================================');

        console.log('Test Case ID: TC-13');
        console.log('Scenario: Book Six Seats');
        console.log('Technique: Boundary Value Analysis');
        console.log('Test Type: Positive');

        console.log('Booking ID:', bookingID);
        console.log('Movie:', movieName);
        console.log('Ticket Price:', ticketPrice);

        console.log(
            'Selected Seats:',
            selectedSeats.join(', ')
        );

        console.log('Expected Seat Count: 6');
        console.log('Actual Seat Count:', actualSeats.length);

        console.log('Expected Total:', expectedTotal);
        console.log('Actual Total:', actualTotal);
        console.log('Saved Booking Total:', bookedTotal);

        console.log('Expected Status: Pending');
        console.log('Actual Status:', actualStatus);

        console.log('Result: PASS');


    } catch (error) {

        console.error('');
        console.error('TC-13: FAIL');
        console.error('Failed Step:', currentStep);
        console.error(error.stack);

        process.exitCode = 1;

        try {

            await saveScreenshot(
                driver,
                'TC13_booking_failed.png'
            );

        } catch (screenshotError) {

            console.error(
                'Screenshot error:',
                screenshotError.message
            );
        }

    } finally {

        await driver.quit();
    }
}


testSixSeatBooking().catch(error => {

    console.error(error.message);
    process.exitCode = 1;

});