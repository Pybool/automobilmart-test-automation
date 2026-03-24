@e2e @showroom @vehicle-detail
Feature: Vehicle Detail Page
  As a customer
  I want to view detailed information about a vehicle
  So that I can make an informed purchase decision

  Background:
    Given the application is running

  @smoke
  Scenario: Vehicle detail page URL contains the slug
    When I navigate to "/show-room/test-vehicle-slug"
    Then the current URL should contain "show-room"

  @smoke
  Scenario: Vehicle detail page loads without crashing
    When I navigate to "/show-room/toyota-gr-supra-2024-engine"
    Then the page body should not be empty
    And no critical JavaScript errors should be present

  @ui
  Scenario: Vehicle detail page shows vehicle information
    Given I am on a vehicle detail page
    Then the page should contain vehicle information

  @ui
  Scenario: Vehicle detail page has a back navigation option
    Given I am on a vehicle detail page
    Then the page should contain a back navigation link or button

  @ui @wip
  Scenario: Vehicle detail page shows image gallery
    Given I am on a vehicle detail page for a listing that has images
    Then I should see an image gallery or at least one vehicle image

  @ui @wip
  Scenario: Vehicle detail page shows price information
    Given I am on a vehicle detail page for a listed vehicle
    Then I should see the vehicle price displayed

  @ui @wip
  Scenario: Vehicle detail page shows Buy Now button for available vehicles
    Given I am on a vehicle detail page for an available vehicle
    Then I should see a purchase action button

  @ui @wip
  Scenario: Vehicle detail page shows installment option when available
    Given I am on a vehicle detail page for a vehicle with installment options
    Then I should see an installment payment option
