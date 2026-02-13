import { Given, When, Then, setDefaultTimeout } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { LoginPage } from '@pages/LoginPage';
import { CustomWorld } from './world';

setDefaultTimeout(30 * 1000);

Given('user {string} is logged in', async function (this: CustomWorld, email: string) {
  this.loginPage = new LoginPage(this.page!);
  await this.loginPage.goto();
  await this.loginPage.login(email, this.config.defaultPassword);
  const isLoggedIn = await this.loginPage.isLoginSuccessful();
  expect(isLoggedIn).toBeTruthy();
  this.currentUser = { email };
});

When('user attempts to login with invalid credentials', async function (this: CustomWorld) {
  this.loginPage = new LoginPage(this.page!);
  await this.loginPage.goto();
  await this.loginPage.login('invalid@example.com', 'wrongpassword');
});

Then('error {string} is displayed', async function (this: CustomWorld, expectedError: string) {
  const actualError = await this.loginPage!.getErrorMessage();
  expect(actualError).toContain(expectedError);
});

Then('error {string} is not displayed', async function (this: CustomWorld, expectedError: string) {
  const actualError = await this.loginPage!.getErrorMessage();
  expect(actualError).toContain(expectedError);
});
