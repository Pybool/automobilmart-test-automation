@e2e @navigation @smoke
Feature: Application Navigation
  As a user
  I want to navigate freely across the application
  So that I can access all areas of Automobilmart

  Background:
    Given the application is running

  @smoke
  Scenario: Landing page loads successfully
    When I navigate to "/"
    Then the page should load without a 5xx error
    And the page title should not be empty

  @smoke
  Scenario: Showroom page loads successfully
    When I navigate to "/show-room"
    Then the page should load without a 5xx error
    And the current URL should contain "show-room"

  @smoke
  Scenario: About Us page loads successfully
    When I navigate to "/about-us"
    Then the page should load without a 5xx error

  @smoke
  Scenario: Login page loads successfully
    When I navigate to "/login"
    Then the page should load without a 5xx error
    And the current URL should contain "login"

  @smoke
  Scenario: Bounties page loads successfully
    When I navigate to "/bounties"
    Then the page should load without a 5xx error

  @smoke
  Scenario: Profile page is accessible
    When I navigate to "/profile"
    Then the page should load without a 5xx error

  @smoke
  Scenario: Garage page is accessible
    When I navigate to "/garage"
    Then the page should load without a 5xx error

  @smoke
  Scenario: KYC page is accessible
    When I navigate to "/complete-kyc"
    Then the page should load without a 5xx error

  @smoke
  Scenario: Guarantor verification form loads
    When I navigate to "/forms/guarantor-verification"
    Then the page should load without a 5xx error

  @smoke
  Scenario: Admin vehicle management page is accessible
    When I navigate to "/admin/vehicle-management"
    Then the page should load without a 5xx error

  @navigation
  Scenario: Back navigation works between pages
    Given I am on the showroom page
    When I navigate to "/login"
    And I go back in browser history
    Then the current URL should contain "show-room"

  @navigation
  Scenario: Navigating to unknown route does not crash the app
    When I navigate to "/this-route-absolutely-does-not-exist-xyz"
    Then the page body should not be empty

  @navigation
  Scenario: Showroom link on landing page navigates to showroom
    Given I am on the landing page
    When I click the showroom navigation link
    Then the current URL should contain "show-room"

  @navigation
  Scenario: Login link navigates to login page
    Given I am on the landing page
    When I click the login navigation link
    Then the current URL should contain "login"
