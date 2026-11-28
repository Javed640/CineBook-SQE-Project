const { Builder, By, until } = require('selenium-webdriver');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const BASE_URL = 'http://127.0.0.1:5000';

const CUSTOMER_EMAIL = 'selenium.test@javed.com';
const CUSTOMER_PASSWORD = process.env.CINEBOOK_TEST_PASSWORD;

const ADMIN_EMAIL = process.env.CINEBOOK_ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.CINEBOOK_ADMIN_PASSWORD;

const SCREENSHOT_DIR = path.join(
    __dirname,
    '../../reports/Member_2_Javed_Ali/screenshots'
);

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });


// ==========================================
// Helper: Save Screenshot
// ==========================================

async function saveScreenshot(driver, filename) {

    fs.writeFileSync(
        path.join(SCREENSHOT_DIR, filename),
        await driver.takeScreenshot(),
        'base64'
    );
}


// ==========================================
// Helper: Safe Click
// ==========================================

async function safeClick(driver, element) {

    await driver.wait(
        until.elementIsVisible(element), 10000
    );

    await driver.wait(
        until.elementIsEnabled(element), 10000
    );

    await driver.executeScript(`
        arguments[0].scrollIntoView({
            block: 'center',
            inline: 'center',
            behavior: 'instant'
        });
    `, element);

    await driver.wait(async () => {

        const clickable = await driver.executeScript(`
            const el = arguments[0];
            const r = el.getBoundingClientRect();

            const left = Math.max(0, r.left);
            const right = Math.min(innerWidth, r.right);
            const top = Math.max(0, r.top);
            const bottom = Math.min(innerHeight, r.bottom);

            if (right <= left || bottom <= top) {
                return false;
            }

            const target = document.elementFromPoint(
                (left + right) / 2,
                (top + bottom) / 2
            );

            return target === el || el.contains(target);
        `, element);

        if (!clickable) return false;

        try {

            await element.click();
            return true;

        } catch (error) {

            if (error.name === 'ElementClickInterceptedError') {
                return false;
            }

            throw error;
        }

    }, 10000);
}


// ==========================================
// Helper: Login
// ==========================================

async function login(driver, email, password, destination) {

    await driver.get(BASE_URL);

    await driver.wait(
        until.elementLocated(By.id('login-email')),
        10000
    );

    await driver.findElement(
        By.id('login-email')
    ).sendKeys(email);

    await driver.findElement(
        By.id('login-password')
    ).sendKeys(password);

    await safeClick(
        driver,
        await driver.findElement(
            By.css('#login-form button[type="submit"]')
        )
    );

    await driver.wait(
        until.urlIs(BASE_URL + destination),
        10000
    );
}


// ==========================================
// Helper: Load Booking History
// ==========================================

async function openBookings(driver) {

    await driver.get(BASE_URL + '/bookings');

    await driver.wait(
        until.elementLocated(
            By.css('#booking-list .ticket, #booking-list .empty, #booking-list .message')
        ),
        10000
    );

    const errors = await driver.findElements(
        By.css('#booking-list .message')
    );

    assert.equal(
        errors.length, 0,
        'Booking history failed to load'
    );
}


// ==========================================
// Helper: Read Booking ID
// ==========================================

async function getBookingID(ticket) {

    const text = await ticket.findElement(
        By.css('.ticket-info small')
    ).getText();

    return text.match(/CB-\d+/i)?.[0].toUpperCase();
}


// ==========================================
// Helper: Find Booking
// ==========================================

async function findBooking(driver, bookingID) {

    const tickets = await driver.findElements(
        By.css('#booking-list .ticket')
    );

    for (const ticket of tickets) {

        if (await getBookingID(ticket) === bookingID) {
            return ticket;
        }
    }

    return null;
}


// ==========================================
// Helper: Read Booking Status
// ==========================================

async function getStatus(ticket) {

    return (
        await ticket.findElement(
            By.css('.ticket-side > :first-child')
        ).getText()
    ).trim().toLowerCase();
}


// ==========================================
// TC-26: Cancel Confirmed Booking
// Technique: State Transition Testing
// ==========================================

async function testCancellation() {

    assert.ok(CUSTOMER_PASSWORD, 'Customer password required');
    assert.ok(ADMIN_EMAIL, 'Admin email required');
    assert.ok(ADMIN_PASSWORD, 'Admin password required');

    let customer;
    let admin;

    let currentStep = 'Browser initialization';

    try {

        customer = await new Builder()
            .forBrowser('chrome')
            .build();

        await customer.manage().window().maximize();


        // ==================================
        // TEST PRECONDITION SETUP
        // ==================================

        // Step 1: Customer login

        currentStep = 'Customer login';

        await login(
            customer,
            CUSTOMER_EMAIL,
            CUSTOMER_PASSWORD,
            '/movies'
        );

        console.log('Customer login: SUCCESS');


        // Step 2: Record existing booking IDs

        currentStep = 'Read existing booking IDs';

        await openBookings(customer);

        const existingIDs = new Set();

        const oldTickets = await customer.findElements(
            By.css('#booking-list .ticket')
        );

        for (const ticket of oldTickets) {
            existingIDs.add(await getBookingID(ticket));
        }


        // Step 3: Open movie catalogue

        currentStep = 'Open movie catalogue';

        await customer.get(BASE_URL + '/movies');

        await customer.wait(
            until.elementLocated(By.css('.movie-card')),
            10000
        );

        const cards = await customer.findElements(
            By.css('.movie-card')
        );

        let movieName;
        let selectedSeat;
        let seatFound = false;


        // Step 4: Find an available seat

        currentStep = 'Find available seat';

        for (const card of cards) {

            const button = await card.findElement(
                By.css('button.primary')
            );

            if (!(await button.isEnabled())) {
                continue;
            }

            movieName = await card.findElement(
                By.css('h3')
            ).getText();

            await safeClick(customer, button);

            await customer.wait(
                until.elementLocated(
                    By.css('#seat-grid button.seat')
                ),
                10000
            );

            const seats = await customer.findElements(
                By.css('#seat-grid button.seat:not([disabled])')
            );

            if (seats.length > 0) {

                selectedSeat = await seats[0].getAttribute(
                    'data-seat'
                );

                await safeClick(customer, seats[0]);

                seatFound = true;
                break;
            }

            await safeClick(
                customer,
                await customer.findElement(
                    By.id('close-booking')
                )
            );

            await customer.wait(
                until.elementIsNotVisible(
                    await customer.findElement(
                        By.id('booking-dialog')
                    )
                ),
                10000
            );
        }

        assert.ok(
            seatFound,
            'No available seat found'
        );

        console.log('Movie:', movieName);
        console.log('Selected Seat:', selectedSeat);


        // Step 5: Create fresh booking

        currentStep = 'Create fresh booking';

        await safeClick(
            customer,
            await customer.findElement(
                By.id('submit-booking')
            )
        );

        await customer.wait(
            until.urlIs(BASE_URL + '/bookings'),
            10000
        );


        // Step 6: Find newly created booking

        currentStep = 'Identify new booking';

        const newBooking = await customer.wait(async () => {

            const tickets = await customer.findElements(
                By.css('#booking-list .ticket')
            );

            for (const ticket of tickets) {

                const id = await getBookingID(ticket);

                if (!id || existingIDs.has(id)) {
                    continue;
                }

                const title = await ticket.findElement(
                    By.css('h2')
                ).getText();

                const paragraphs = await ticket.findElements(
                    By.css('.ticket-info p')
                );

                const lines = await Promise.all(
                    paragraphs.map(p => p.getText())
                );

                if (
                    title === movieName &&
                    lines.includes('Seats: ' + selectedSeat)
                ) {
                    return ticket;
                }
            }

            return false;

        }, 10000, 'New booking not found');

        const bookingID = await getBookingID(newBooking);

        assert.equal(
            await getStatus(newBooking),
            'pending'
        );

        console.log('New Booking ID:', bookingID);
        console.log('Booking created: SUCCESS');


        // Step 7: Open independent admin browser

        currentStep = 'Admin login';

        admin = await new Builder()
            .forBrowser('chrome')
            .build();

        await admin.manage().window().maximize();

        await login(
            admin,
            ADMIN_EMAIL,
            ADMIN_PASSWORD,
            '/admin'
        );

        console.log('Admin login: SUCCESS');


        // Step 8: Open Booking Requests

        currentStep = 'Open admin booking requests';

        const requestsTab = await admin.wait(
            until.elementLocated(
                By.id('requests-tab')
            ),
            10000
        );

        await safeClick(admin, requestsTab);


        // Step 9: Find the exact new booking

        currentStep = 'Find booking in admin panel';

        const adminRow = await admin.wait(async () => {

            const rows = await admin.findElements(
                By.css('#admin-booking-list tr')
            );

            for (const row of rows) {

                const cells = await row.findElements(
                    By.css('td')
                );

                if (cells.length < 6) continue;

                const idText = await cells[0].getText();

                const id = idText.match(/CB-\d+/i)?.[0];

                if (id?.toUpperCase() === bookingID) {
                    return row;
                }
            }

            return false;

        }, 10000, 'Booking not found in admin panel');


        // Step 10: Confirm booking

        currentStep = 'Admin confirms booking';

        const confirmButton = await adminRow.findElement(
            By.xpath('.//button[normalize-space()="Confirm"]')
        );

        await safeClick(admin, confirmButton);

        const adminToast = await admin.findElement(
            By.id('toast')
        );

        await admin.wait(
            until.elementTextIs(
                adminToast,
                'Booking confirmed.'
            ),
            10000
        );

        console.log('Admin confirmation: SUCCESS');

        await admin.quit();
        admin = null;


        // ==================================
        // ACTUAL TC-26 TEST EXECUTION
        // ==================================

        // Step 11: Refresh customer history

        currentStep = 'Refresh customer bookings';

        await openBookings(customer);

        const confirmedBooking = await customer.wait(
            async () => await findBooking(
                customer, bookingID
            ),
            10000
        );


        // Step 12: Verify initial state

        currentStep = 'Verify Confirmed state';

        const initialStatus = await getStatus(
            confirmedBooking
        );

        assert.equal(initialStatus, 'confirmed');

        console.log('Initial Status:', initialStatus);

        await customer.executeScript(
            "arguments[0].scrollIntoView({block:'center'});",
            confirmedBooking
        );

        await saveScreenshot(
            customer,
            '28_selenium_TC26_before_cancellation.png'
        );


        // Step 13: Cancel booking

        currentStep = 'Click Cancel booking';

        const cancelButton =
            await confirmedBooking.findElement(
                By.xpath(
                    './/button[normalize-space()="Cancel booking"]'
                )
            );

        await safeClick(customer, cancelButton);


        // Step 14: Accept confirmation alert

        currentStep = 'Accept confirmation alert';

        const alert = await customer.wait(
            until.alertIsPresent(),
            10000
        );

        assert.equal(
            await alert.getText(),
            'Cancel this booking?'
        );

        await alert.accept();

        console.log('Cancellation alert accepted');


        // Step 15: Verify cancellation message

        currentStep = 'Verify cancellation message';

        const toast = await customer.findElement(
            By.id('toast')
        );

        await customer.wait(
            until.elementTextIs(
                toast,
                'Booking cancelled.'
            ),
            10000
        );

        const actualMessage = await toast.getText();

        assert.equal(
            actualMessage,
            'Booking cancelled.'
        );


        // Step 16: Verify final state

        currentStep = 'Verify Cancelled state';

        const cancelledBooking = await customer.wait(
            async () => {

                try {

                    const ticket = await findBooking(
                        customer, bookingID
                    );

                    if (!ticket) return false;

                    return await getStatus(ticket) ===
                        'cancelled' ? ticket : false;

                } catch (error) {

                    if (
                        error.name ===
                        'StaleElementReferenceError'
                    ) {
                        return false;
                    }

                    throw error;
                }

            }, 10000
        );

        const finalStatus = await getStatus(
            cancelledBooking
        );

        assert.equal(finalStatus, 'cancelled');


        // Step 17: Verify cancellation button removed

        currentStep = 'Verify cancellation button removed';

        const cancelButtons =
            await cancelledBooking.findElements(
                By.xpath(
                    './/button[normalize-space()="Cancel booking"]'
                )
            );

        assert.equal(cancelButtons.length, 0);

        await customer.executeScript(
            "arguments[0].scrollIntoView({block:'center'});",
            cancelledBooking
        );


        // Step 18: Save final evidence

        await saveScreenshot(
            customer,
            '29_selenium_TC26_cancellation_pass.png'
        );


        // Step 19: Print results

        console.log('');
        console.log('CINEBOOK - SELENIUM TESTING');
        console.log('================================');
        console.log('Test Case ID: TC-26');
        console.log('Scenario: Cancel Confirmed Booking');
        console.log('Technique: State Transition Testing');
        console.log('Test Type: Positive');
        console.log('Booking ID:', bookingID);
        console.log('Movie:', movieName);
        console.log('Expected Initial State: Confirmed');
        console.log('Actual Initial State:', initialStatus);
        console.log('Expected Final State: Cancelled');
        console.log('Actual Final State:', finalStatus);
        console.log('Expected Message: Booking cancelled.');
        console.log('Actual Message:', actualMessage);
        console.log('Remaining Cancel Buttons:', cancelButtons.length);
        console.log('Result: PASS');


    } catch (error) {

        console.error('');
        console.error('TC-26: FAIL');
        console.error('Failed Step:', currentStep);
        console.error(error.stack);

        process.exitCode = 1;

        try {

            if (admin) {

                await saveScreenshot(
                    admin,
                    'TC26_admin_failed.png'
                );
            }

            if (customer) {

                await saveScreenshot(
                    customer,
                    'TC26_cancellation_failed.png'
                );
            }

        } catch (screenshotError) {

            console.error(screenshotError.message);
        }

    } finally {

        if (admin) await admin.quit();
        if (customer) await customer.quit();
    }
}

testCancellation().catch(error => {

    console.error(error.message);
    process.exitCode = 1;

});