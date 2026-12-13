require('./dotenv/dist').config({ override: true });

const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './tests',

    fullyParallel: false,
    workers: 1,

    timeout: 120000,

    expect: {
        timeout: 20000
    },

    reporter: [
        ['list'],
        ['html', { open: 'never' }]
    ],

    use: {
        baseURL: 'https://ecorouteai.com/',

        headless: true,
        screenshot: 'only-on-failure',
        trace: 'retain-on-failure',

        video: {
            mode: 'on',
            size: {
                width: 1280,
                height: 720
            }
        },

        launchOptions: {
          slowMo: 100
      }
    },

    projects: [
        {
            name: 'chromium',
            use: {
                ...devices['Desktop Chrome']
            }
        }
    ]
});