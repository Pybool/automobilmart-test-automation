@e2e @auth @smoke
Feature: User Authentication - Login
  As a visitor
  I want to log in to Automobilmart
  So that I can access my account and make purchases

  Background:
    Given the application is running
    And I am on the login page

  @happy-path @smoke
  Scenario: Login page loads with correct URL
    Then the current URL should contain "login"
    And the page title should not be empty

  @happy-path @smoke
  Scenario: Login form renders required input elements
    Then I should see an email input field
    And I should see a submit button

  @happy-path
  Scenario: User requests OTP with a valid email
    When I enter email "testuser@automobilmart.com"
    And I click the send OTP button
    Then I should see the OTP step or a success confirmation

  @validation
  Scenario: User cannot submit with an empty email
    When I click the send OTP button without entering an email
    Then the form should not submit successfully

  @validation
  Scenario: User cannot request OTP with a malformed email
    When I enter email "not-an-email@@"
    And I click the send OTP button
    Then I should see a validation error or the request is rejected

  @navigation
  Scenario: Login page loads without critical JavaScript errors
    Then no critical JavaScript errors should be present

  @ui @smoke
  Scenario: Navigation bar is visible on the login page
    Then the navigation bar should be visible on the page

  @ui
  Scenario: Google sign-in option is present
    Then the page should contain a Google sign-in option
