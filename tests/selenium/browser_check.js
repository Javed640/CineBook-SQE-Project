const { Builder } = require('selenium-webdriver');

async function browserCheck() {

    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {
        await driver.get('http://127.0.0.1:5000');

        console.log('Browser opened successfully');
        console.log('Page Title:', await driver.getTitle());

    } finally {
        await driver.quit();
    }
}

browserCheck();