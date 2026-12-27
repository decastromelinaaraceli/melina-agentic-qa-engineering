import { expect } from '@playwright/test';
import { UiBase } from '@ui/UiBase';

export interface LoginCredentials {
  email: string
  password: string
}

export class LoginPage extends UiBase {
  async openProjects(): Promise<void> {
    await this.page.goto(this.buildUrl('/projects'));
  }

  async assertProjectsPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/projects(?:[?#]|$)/);
    await expect(this.page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible();
  }

  async goto(): Promise<void> {
    await this.page.goto(this.buildUrl('/login?next=/projects'));
  }

  async loginSuccessfully(credentials: LoginCredentials): Promise<void> {
    await this.page.getByTestId('login-email').fill(credentials.email);
    await this.page.getByTestId('login-continue').click();
    await this.page.getByTestId('login-password').fill(credentials.password);
    await this.page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(this.page).toHaveURL(/\/projects(?:[?#]|$)/);
    await expect(this.page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible();
  }
}
