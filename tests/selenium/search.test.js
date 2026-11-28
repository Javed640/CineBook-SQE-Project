const { Builder, By, until } = require('selenium-webdriver');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const BASE_URL = 'http://127.0.0.1:5000';
const EMAIL = 'selenium.test@javed.com';
const PASSWORD = process.env.CINEBOOK_TEST_PASSWORD;
const SEARCH_TERM = 'Zootopia';

const SCREENSHOT_DIR = path.join(
    __dirname,
    '../../reports/Member_2_Javed_Ali/screenshots'
);

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });


// ==========================================
// TC-003: Search Existing Movie
// ==========================================

async function testMovieSearch() {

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

        // Step 4: Enter movie name

        const searchBox = await driver.wait(
            until.elementLocated(By.id('search')),
            10000
        );

        await searchBox.clear();
        await searchBox.sendKeys(SEARCH_TERM);

        // Step 5: Wait for matching search results

        await driver.wait(async () => {

            const elements = await driver.findElements(
                By.css('.movie-card h3')
            );

            const titles = await Promise.all(
                elements.map(element => element.getText())
            );

            return titles.length > 0 &&
                titles.every(title =>
                    title.toLowerCase().includes(
                        SEARCH_TERM.toLowerCase()
                    )
                );

        }, 10000);

        // Step 6: Get actual search results

        const movies = await driver.findElements(
            By.css('.movie-card h3')
        );

        const movieTitles = await Promise.all(
            movies.map(movie => movie.getText())
        );

        // Step 7: Verify search results

        assert.ok(
            movieTitles.includes(SEARCH_TERM),
            'Expected movie was not found'
        );

        assert.ok(
            movieTitles.every(title =>
                title.toLowerCase().includes(
                    SEARCH_TERM.toLowerCase()
                )
            )
        );

        // Step 8: Capture screenshot

        const screenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            path.join(
                SCREENSHOT_DIR,
                '18_selenium_TC003_movie_search_pass.png'
            ),
            screenshot,
            'base64'
        );

        // Step 9: Display test results

        console.log('CINEBOOK - SELENIUM SEARCH TESTING');
        console.log('================================');
        console.log('Test Case: TC-003');
        console.log('Scenario: Search Existing Movie');
        console.log('Search Input:', SEARCH_TERM);
        console.log('Expected:', SEARCH_TERM);
        console.log('Actual:', movieTitles.join(', '));
        console.log('Movies Found:', movieTitles.length);
        console.log('Result: PASS');

    } catch (error) {

        console.error('TC-003: FAIL');
        console.error(error.message);

        process.exitCode = 1;

        const screenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            path.join(
                SCREENSHOT_DIR,
                'TC003_movie_search_failed.png'
            ),
            screenshot,
            'base64'
        );

    } finally {

        await driver.quit();
    }
}

testMovieSearch().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});