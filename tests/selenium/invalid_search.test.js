const { Builder, By, until } = require('selenium-webdriver');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const BASE_URL = 'http://127.0.0.1:5000';
const EMAIL = 'selenium.test@javed.com';
const PASSWORD = process.env.CINEBOOK_TEST_PASSWORD;
const SEARCH_TERM = 'NoSuchMovieTitleXYZ';

const SCREENSHOT_DIR = path.join(
    __dirname,
    '../../reports/Member_2_Javed_Ali/screenshots'
);

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });


// ==========================================
// TC-05: Search Non-Existing Movie
// Technique: Equivalence Partitioning
// Type: Negative Testing
// ==========================================

async function testInvalidSearch() {

    assert.ok(PASSWORD, 'Test account password is required');

    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {

        await driver.manage().window().maximize();

        // Step 1: Open CineBook

        await driver.get(BASE_URL);

        // Step 2: Login to customer account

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

        await driver.findElement(
            By.css('#login-form button[type="submit"]')
        ).click();

        // Step 3: Wait for movies page

        await driver.wait(
            until.urlIs(BASE_URL + '/movies'),
            10000
        );

        await driver.wait(
            until.elementLocated(By.css('.movie-card')),
            10000
        );

        // Step 4: Enter non-existing movie name

        const searchBox = await driver.wait(
            until.elementLocated(By.id('search')),
            10000
        );

        await searchBox.clear();
        await searchBox.sendKeys(SEARCH_TERM);

        // Step 5: Wait for no-results message

        const message = await driver.wait(
            until.elementLocated(
                By.css('#movie-grid .empty')
            ),
            10000
        );

        await driver.wait(
            until.elementTextIs(
                message,
                'No movies match your search.'
            ),
            10000
        );

        // Step 6: Read actual results

        const actualMessage = await message.getText();

        const movies = await driver.findElements(
            By.css('.movie-card')
        );

        const movieCount = await driver.findElement(
            By.id('movie-count')
        ).getText();

        // Step 7: Verify expected results

        assert.equal(
            actualMessage,
            'No movies match your search.'
        );

        assert.equal(movies.length, 0);
        assert.equal(movieCount, '0');

        // Step 8: Capture screenshot

        const screenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            path.join(
                SCREENSHOT_DIR,
                '21_selenium_TC05_invalid_search_pass.png'
            ),
            screenshot,
            'base64'
        );

        // Step 9: Display test results

        console.log('CINEBOOK - SELENIUM TESTING');
        console.log('==============================');
        console.log('Test Case ID: TC-05');
        console.log('Scenario: Search Non-Existing Movie');
        console.log('Technique: Equivalence Partitioning');
        console.log('Test Type: Negative');
        console.log('Search Input:', SEARCH_TERM);
        console.log('Expected: No movies match your search.');
        console.log('Actual:', actualMessage);
        console.log('Expected Movie Count: 0');
        console.log('Actual Movie Count:', movieCount);
        console.log('Result: PASS');

    } catch (error) {

        console.error('TC-05: FAIL');
        console.error(error.message);

        process.exitCode = 1;

        const screenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            path.join(
                SCREENSHOT_DIR,
                'TC05_invalid_search_failed.png'
            ),
            screenshot,
            'base64'
        );

    } finally {

        await driver.quit();
    }
}

testInvalidSearch().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});