const { Builder, By, until } = require('selenium-webdriver');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const BASE_URL = 'http://127.0.0.1:5000';

const NAME = 'Selenium Registration User';
const EMAIL = `selenium_${Date.now()}@javed.com`;
const PASSWORD = process.env.CINEBOOK_TEST_PASSWORD;

const SCREENSHOT_DIR = path.join(
    __dirname,
    '../../reports/Member_2_Javed_Ali/screenshots'
);

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });


// ==========================================
// TC-01: Valid Registration
// Technique: Equivalence Partitioning
// Type: Positive Testing
// ==========================================

async function testValidRegistration() {

    assert.ok(PASSWORD, 'Test password is required');

    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {

        await driver.manage().window().maximize();

        // Step 1: Open CineBook

        await driver.get(BASE_URL);

        // Step 2: Open registration form

        const registerTab = await driver.wait(
            until.elementLocated(By.id('register-tab')),
            10000
        );

        await registerTab.click();

        // Step 3: Wait for registration form

        const registerForm = await driver.findElement(
            By.id('register-form')
        );

        await driver.wait(
            until.elementIsVisible(registerForm),
            10000
        );

        // Step 4: Enter full name

        await driver.findElement(
            By.id('register-name')
        ).sendKeys(NAME);

        // Step 5: Enter unique email

        await driver.findElement(
            By.id('register-email')
        ).sendKeys(EMAIL);

        // Step 6: Enter password

        await driver.findElement(
            By.id('register-password')
        ).sendKeys(PASSWORD);

        // Step 7: Confirm password

        await driver.findElement(
            By.id('confirm-password')
        ).sendKeys(PASSWORD);

        // Step 8: Submit registration form

        await driver.findElement(
            By.css('#register-form button[type="submit"]')
        ).click();

        // Step 9: Wait for success message

        const message = await driver.wait(
            until.elementLocated(By.id('auth-message')),
            10000
        );

        await driver.wait(
            until.elementTextIs(
                message,
                'Account created. Please log in.'
            ),
            10000
        );

        // Step 10: Read actual result

        const actualMessage = await message.getText();

        // Step 11: Verify expected result

        assert.equal(
            actualMessage,
            'Account created. Please log in.'
        );

        const loginForm = await driver.findElement(
            By.id('login-form')
        );

        await driver.wait(
            until.elementIsVisible(loginForm),
            10000
        );

        assert.equal(
            await loginForm.isDisplayed(),
            true
        );

        // Verify registered email appears in login form

        const loginEmail = await driver.findElement(
            By.id('login-email')
        ).getAttribute('value');

        assert.equal(loginEmail, EMAIL);

        // Step 12: Capture screenshot

        const screenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            path.join(
                SCREENSHOT_DIR,
                '23_selenium_TC01_valid_registration_pass.png'
            ),
            screenshot,
            'base64'
        );

        // Step 13: Display results

        console.log('CINEBOOK - SELENIUM TESTING');
        console.log('================================');
        console.log('Test Case ID: TC-01');
        console.log('Scenario: Valid Registration');
        console.log('Technique: Equivalence Partitioning');
        console.log('Test Type: Positive');
        console.log('Name:', NAME);
        console.log('Email:', EMAIL);
        console.log('Expected: Account created. Please log in.');
        console.log('Actual:', actualMessage);
        console.log('Login Form Displayed: Yes');
        console.log('Result: PASS');

    } catch (error) {

        console.error('TC-01: FAIL');
        console.error(error.message);

        process.exitCode = 1;

        const screenshot = await driver.takeScreenshot();

        fs.writeFileSync(
            path.join(
                SCREENSHOT_DIR,
                'TC01_registration_failed.png'
            ),
            screenshot,
            'base64'
        );

    } finally {

        await driver.quit();
    }
}

testValidRegistration().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});