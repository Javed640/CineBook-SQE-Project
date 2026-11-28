const { Builder, By, until } = require('selenium-webdriver');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Application URL and test credentials

const BASE_URL = 'http://127.0.0.1:5000';
const EMAIL = 'selenium.test@javed.com';
const PASSWORD = process.env.CINEBOOK_TEST_PASSWORD;
const WRONG_PASSWORD = 'Wrong@12345';

// Screenshot directory

const SCREENSHOT_DIR = path.join(
    __dirname,
    '../../reports/Member_2_Javed_Ali/screenshots'
);

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });


// ==========================================
// Helper Function: Take Screenshot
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
// Helper Function: Enter Login Details
// ==========================================

async function enterLoginDetails(driver, email, password) {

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

    await driver.findElement(
        By.css('#login-form button[type="submit"]')
    ).click();
}


// ==========================================
// TC-001: Valid Login — Positive Testing
// ==========================================

async function testValidLogin() {

    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {

        await driver.manage().window().maximize();

        await enterLoginDetails(
            driver,
            EMAIL,
            PASSWORD
        );

        await driver.wait(
            until.urlIs(BASE_URL + '/movies'),
            10000
        );

        const actualURL = await driver.getCurrentUrl();

        assert.equal(
            actualURL,
            BASE_URL + '/movies'
        );

        await driver.wait(
            until.elementLocated(By.id('movie-grid')),
            10000
        );

        await driver.wait(
            until.elementLocated(By.css('.movie-card')),
            10000
        );

        await saveScreenshot(
            driver,
            '15_selenium_TC001_valid_login_pass.png'
        );

        console.log('TC-001: Valid Login');
        console.log('Expected: Movies page opens');
        console.log('Actual: Movies page opened');
        console.log('Result: PASS');
        console.log('--------------------------------');

        return true;

    } catch (error) {

        await saveScreenshot(
            driver,
            'TC001_valid_login_failed.png'
        );

        console.log('TC-001: FAIL');
        console.log(error.message);

        return false;

    } finally {

        await driver.quit();
    }
}


// ==========================================
// TC-002: Invalid Login — Negative Testing
// ==========================================

async function testInvalidLogin() {

    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {

        await driver.manage().window().maximize();

        await enterLoginDetails(
            driver,
            EMAIL,
            WRONG_PASSWORD
        );

        const message = await driver.wait(
            until.elementLocated(By.id('auth-message')),
            10000
        );

        await driver.wait(
            until.elementTextIs(
                message,
                'Invalid email or password.'
            ),
            10000
        );

        const actualMessage = await message.getText();

        assert.equal(
            actualMessage,
            'Invalid email or password.'
        );

        assert.equal(
            new URL(await driver.getCurrentUrl()).pathname,
            '/'
        );

        await saveScreenshot(
            driver,
            '16_selenium_TC002_invalid_login_pass.png'
        );

        console.log('TC-002: Invalid Login');
        console.log('Expected: Invalid email or password.');
        console.log('Actual:', actualMessage);
        console.log('Result: PASS');
        console.log('--------------------------------');

        return true;

    } catch (error) {

        await saveScreenshot(
            driver,
            'TC002_invalid_login_failed.png'
        );

        console.log('TC-002: FAIL');
        console.log(error.message);

        return false;

    } finally {

        await driver.quit();
    }
}


// ==========================================
// Execute All Login Test Cases
// ==========================================

async function runTests() {

    console.log('CINEBOOK - SELENIUM LOGIN TESTING');
    console.log('================================');

    const results = [
        await testValidLogin(),
        await testInvalidLogin()
    ];

    const passed = results.filter(Boolean).length;
    const failed = results.length - passed;

    console.log('FINAL TEST SUMMARY');
    console.log('Total Tests:', results.length);
    console.log('Passed:', passed);
    console.log('Failed:', failed);

    process.exitCode = failed > 0 ? 1 : 0;
}

runTests().catch(error => {
    console.error(error);
    process.exitCode = 1;
});