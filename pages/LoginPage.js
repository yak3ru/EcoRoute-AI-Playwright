class LoginPage {
    constructor(page) {
        this.page = page;

        this.username = page.getByPlaceholder(
            'Enter your username'
        );

        this.password = page.getByPlaceholder(
            'Enter your password'
        );

        this.loginButton = page.getByRole('button', {
            name: 'Log In',
            exact: true
        });

        this.errorMessage = page.locator('.login-error');

        this.passwordToggle = page.getByRole('button', {
            name: 'Show or hide password'
        });

        this.logoutButton = page.getByRole('button', {
            name: 'Logout'
        });
    }

    async goto() {
        await this.page.goto('/login');
    }

    async login(username, password) {
        if (!username || !password) {
            throw new Error(
                'Missing login credentials. Check your .env file.'
            );
        }

        await this.goto();

        await this.username.fill(username);
        await this.password.fill(password);

        if (!(await this.password.inputValue())) {
            throw new Error('Password field was not populated.');
        }

        await this.loginButton.click();
    }

    async logout() {
        await this.logoutButton.click();
    }
}

module.exports = { LoginPage };